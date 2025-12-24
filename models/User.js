const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    shortId: {
        type: String,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
    },
    token:{
        type : String,
        default : ''
    }
});

// Assign a short, human-friendly id like 01, 02, 03...
UserSchema.pre('save', async function () {
    if (!this.isNew || this.shortId) return;
    const count = await this.constructor.countDocuments();
    this.shortId = String(count + 1).padStart(2, '0');
});

const UserModel = mongoose.model('users', UserSchema);
module.exports = UserModel;