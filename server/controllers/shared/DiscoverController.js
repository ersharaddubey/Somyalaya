const Question = require('../../models/shared/Discovermodels');
const User     = require('../../models/shared/User');
const { buildSafeRegex } = require("../../utils/safeRegex");


exports.askQuestion = async (req, res) => {
  try {
    const { userQuestion } = req.body;
    if (!userQuestion)
      return res.status(400).json({ message: 'Question required' });

    const found = await Question.findOne({
      questionText: buildSafeRegex(userQuestion),
      answer: { $ne: 'PENDING' }
    });

    if (found) {
      return res.json({
        found:       true,
        answer:      found.answer,
        explanation: found.explanation,
        category:    found.category,
        source:      'discover'
      });
    }

    const designers = await User.find(
      {
        role: 'designer',
        'portfolio.faqs': { $elemMatch: { isApproved: true } }
      },
      { name: 1, portfolio: 1 }
    );

    let matchedFaq    = null;
    let matchedDesigner = null;
    let matchedPortfolio = null;

    outer:
    for (const designer of designers) {
      for (const portfolioItem of (designer.portfolio || [])) {
        for (const faq of (portfolioItem.faqs || [])) {
          if (
            faq.isApproved &&
            faq.question &&
            faq.question.match(buildSafeRegex(userQuestion))
          ) {
            matchedFaq      = faq;
            matchedDesigner = designer;
            matchedPortfolio = portfolioItem;
            break outer;
          }
        }
      }
    }

    if (matchedFaq) {
      return res.json({
        found:       true,
        answer:      matchedFaq.answer,
        explanation: `${matchedDesigner.name} ke portfolio se — ${matchedPortfolio.category}${matchedPortfolio.subCategory ? ' › ' + matchedPortfolio.subCategory : ''}`,
        category:    matchedPortfolio.category || 'designer-faq',
        source:      'designer-faq',
        designerName: matchedDesigner.name,
        designerId:   matchedDesigner._id,
      });
    }

    const unanswered = new Question({
      questionText: userQuestion,
      answer:       'PENDING',
      category:     'user-submitted'
    });
    await unanswered.save();

    return res.json({
      found:   false,
      message: "Ye sawaal humne note kar liya hai! Abhi jawab available nahi hai, lekin jald hi add kiya jayega. 📝"
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
