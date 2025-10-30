import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    userName: {
      type: String,
      // unique: true,
      // sparse: true,
      // default: undefined,
    },
    email: {
      type: String,
      // unique: true,
      // required: [true, "Email is required"],
    },
    password: {
      type: String,
      // required: [true, "Password is required"],
      // minlength: [8, "Password must be at least 8 characters"],
    },
    onlyFansInfo: {
      video: {
        type: Number,
        default: 0,
      },
      img: {
        type: Number,
        default: 0,
      },
      react: {
        type: Number,
        default: 0,
      },
      imgs: {
        type: [String],
        default: [],
      },
      videos: {
        type: String,
        default: "",
      },
    },
    isPlanActive: {
      type: Boolean,
      default: false,
    },
    paymentIntentId: {
      type: String,
    },
    subscriptionId: {
      type: String,
    },
    planDuration: {
      type: Number,
      default: 0,
    },
    planStartDate: {
      type: Date,
    },
    isPlanFrozen: {
      type: Boolean,
      default: false,
    },
    freezePeriods: [
      {
        start: Date,
        end: Date,
      },
    ],
    isAccountDeactivated: {
      type: Boolean,
      default: false,
    },
    identity: {
      type: String,
    },
    age: {
      type: Number,
    },
    nationality: {
      type: String,
    },
    profileImg: {
      type: String,
      // default:
      //   "https://res.cloudinary.com/ddlwhkn3b/image/upload/v1748289152/SIDESONE/blank-profile-picture-973460_960_720-removebg-preview_nzqjpg.png",
    },
    description: {
      type: String,
    },
    onlyFansVisitonCount: {
      type: Number,
      default: 0,
    },
    view: {
      type: Number,
      default: 0,
    },
    react: {
      type: Number,
      default: 0,
    },
    reactedUsers: {
      type: [String],
    },
    eyeColor: {
      type: String,
    },
    hairColor: {
      type: String,
    },
    height: {
      type: String,
    },
    role: {
      type: String,
      enum: ["User", "Admin"],
      default: "User",
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    purchases: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Membership",
      default: [],
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpire: {
      type: String,
    },
    lastLoginIp: {
      type: String,
    },
    lastLoginAt: {
      type: Date,
    },
    device: {
      type: String,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password") || !this.password) {
      return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.index({ email: 1 });
userSchema.index({ userName: 1 });
userSchema.index({ isPlanActive: 1 });
userSchema.index({ subscriptionId: 1 });
userSchema.index({ isApproved: 1 });
userSchema.index({ role: 1 });

userSchema.index({ 
  userName: 'text', 
  name: 'text' 
}, {
  weights: { userName: 10, name: 5 }
});


const User = mongoose.model("User", userSchema);

export default User;
