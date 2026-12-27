const mongoose = require("mongoose");

const Expense = mongoose.model("Expense", {
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
  },
  category: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  notes: {
    type: String,
    trim: true,
    default: "",
  },
  isPaid: {
    type: Boolean,
    default: true,
  },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
});
module.exports = Expense;
