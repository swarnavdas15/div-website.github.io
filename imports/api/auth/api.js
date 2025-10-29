import { Meteor } from 'meteor/meteor';

export const registerUser = ({ username, email, password }) => {
  return new Promise((resolve, reject) => {
    Meteor.call('users.register', { username, email, password }, (err, res) => {
      if (err) reject(err);
      else resolve(res);
    });
  });
};

export const loginUser = ({ email, password }) => {
  return new Promise((resolve, reject) => {
    Meteor.loginWithPassword(email, password, (err) => {
      if (err) reject(err);
      else {
        const user = Meteor.user();
        resolve({ userId: user._id, username: user.username, role: user.profile.role });
      }
    });
  });
};

export const logoutUser = () => {
  return new Promise((resolve, reject) => {
    Meteor.logout((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};
