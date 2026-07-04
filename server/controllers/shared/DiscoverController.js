const Question    = require('../../models/shared/Discovermodels');
const User        = require('../../models/shared/User');
const ArchivedFaq = require('../../models/shared/ArchivedFaq');
const { buildSafeRegex } = require("../../utils/safeRegex");

const askQuestion = async (req, res) => {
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

    let matchedFaq       = null;
    let matchedDesigner  = null;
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
            matchedFaq       = faq;
            matchedDesigner  = designer;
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

    // Not found among live designers — now check Archived FAQs (from deleted designers)
    const archivedMatch = await ArchivedFaq.findOne({
      question: buildSafeRegex(userQuestion)
    });

    if (archivedMatch) {
      return res.json({
        found:        true,
        answer:       archivedMatch.answer,
        explanation:  `${archivedMatch.designerName} ke portfolio se`,
        category:     'designer-faq',
        source:       'designer-faq',
        designerName: archivedMatch.designerName,
        designerId:   archivedMatch.designerId,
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

// Typeahead suggestions — from all three: Discover (Question) collection + Designer FAQs + Archived FAQs
const suggestQuestions = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ suggestions: [] });
    }

    const searchTerm = q.trim();
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    // 1. Match from Question (Discover) collection
    const discoverMatches = await Question.find(
      { questionText: regex, answer: { $ne: 'PENDING' } },
      { questionText: 1, _id: 0 }
    ).limit(5);

    // 2. Match from Designer FAQs (only approved, live designers)
    const designerMatches = await User.aggregate([
      { $match: { role: 'designer', 'portfolio.faqs.isApproved': true } },
      {
        $project: {
          matchedFaqs: {
            $reduce: {
              input: '$portfolio',
              initialValue: [],
              in: {
                $concatArrays: [
                  '$$value',
                  {
                    $filter: {
                      input: '$$this.faqs',
                      as: 'f',
                      cond: {
                        $and: [
                          { $eq: ['$$f.isApproved', true] },
                          { $regexMatch: { input: '$$f.question', regex: searchTerm, options: 'i' } }
                        ]
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      { $match: { 'matchedFaqs.0': { $exists: true } } },
      { $unwind: '$matchedFaqs' },
      { $limit: 5 },
      { $project: { _id: 0, question: '$matchedFaqs.question' } }
    ]);

    // 3. Match from Archived FAQs (from deleted designers)
    const archivedMatches = await ArchivedFaq.find(
      { question: regex },
      { question: 1, _id: 0 }
    ).limit(5);

    const allSuggestions = [
      ...discoverMatches.map(d => d.questionText),
      ...designerMatches.map(d => d.question),
      ...archivedMatches.map(a => a.question)
    ];

    const seen = new Set();
    const suggestions = [];
    for (const s of allSuggestions) {
      const key = s.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        suggestions.push(s.trim());
      }
      if (suggestions.length >= 8) break;
    }

    res.json({ suggestions });
  } catch (err) {
    console.error('[suggestQuestions] error:', err);
    res.status(500).json({ suggestions: [], message: err.message });
  }
};

module.exports = {
  suggestQuestions,
  discoverController: {
    askQuestion,
    suggest: suggestQuestions
  }
};