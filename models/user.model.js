import mongoose from 'mongoose';
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    accountStatus: {
        type: String,
        enum: ["active", "inactive"],
        default: "inactive"
    },
    profilePicture: {
        profilePicUrl: {
            type: String,
            default:""
        },
        profilePicPublicId: {
            type: String,
            default:""
        }
    },
    refreshToken: {
        type: String,
        default: null
    }
}, { timestamps: true });

userSchema.pre('save', async function() {
    if (!this.isModified('password')) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}

userSchema.methods.createJwt = function (payload, type) {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: type === "accessToken" ? '15m' : "7d" })
}


export const User = mongoose.model('User', userSchema);    