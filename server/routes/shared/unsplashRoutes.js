const router = require('express').Router();
const axios = require('axios');
router.get('/search', async (req, res) => {
  try {
    const {
      query,
      perPage = 8
    } = req.query;
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query is required'
      });
    }
    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query,
        per_page: perPage
      },
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`
      }
    });
    return res.json({
      success: true,
      results: response.data.results
    });
  } catch (err) {
    console.error('Unsplash API error:', err.response?.data || err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch images from Unsplash'
    });
  }
});
module.exports = router;
