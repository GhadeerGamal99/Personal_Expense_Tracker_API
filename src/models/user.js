const mongoose = require("mongoose");
const validator = require("validator");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    lowercase: true,
    validate(val) {
      if (!validator.isEmail(val)) {
        throw new Error("Email is not valid");
      }
    },
  },
  password: {
    type: String,
    required: true,
    trim: true,
    validate(val) {
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[^\s]{8,}$/;
      if (!passwordRegex.test(val)) {
        throw new Error(
          "Password is not valid, requiring uppercase, lowercase, number, and special character",
        );
      }
    },
  },
  age: {
    type: Number,
    default: 18,
    validate(val) {
      if (val < 0) {
        throw new Error("Age is not valid");
      }
    },
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(val) {
      if (val < 0) {
        throw new Error("Monthly Budget is not valid");
      }
    },
  },
  tokens: [
    {
      type: String,
      required: true,
    },
  ],
});

userSchema.pre("save", async function () {
  const user = this;
  if (user.isModified("password")) {
    user.password = await bcryptjs.hash(user.password, 8);
  }
});
userSchema.statics.findByCredentials = async (em, pass) => {
  const user = await User.findOne({ email: em });
  if (!user) {
    throw new Error("Unable to login");
  }
  const isMatch = await bcryptjs.compare(pass, user.password);
  if (!isMatch) {
    throw new Error("Unable to login");
  }
  return user;
};
userSchema.methods.generateToken = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id.toString() }, "tokenList");
  user.tokens = user.tokens.concat(token);
  await user.save();
  return token;
};
userSchema.methods.toJSON=function(){
    const user = this;
    const userObj=user.toObject()
    delete userObj.password
    delete userObj.tokens
    return userObj
}

const User = mongoose.model("User", userSchema);

module.exports = User;
