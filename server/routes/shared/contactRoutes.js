const express = require('express');
const router = express.Router();
<<<<<<< HEAD
const {
  createInquiry,
  getInquiries,
  deleteInquiry
} = require('../../controllers/shared/contactController');

router.post('/', createInquiry);
router.get('/', getInquiries);
router.delete('/:id', deleteInquiry);

module.exports = router;
=======
const contactController = require('../../controllers/shared/contactController');
router.get('/', contactController.getAllContacts);
router.post('/', contactController.createContact);
router.delete('/:id', contactController.deleteContact);
module.exports = router;
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
