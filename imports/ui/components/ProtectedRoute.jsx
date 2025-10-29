import React from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';

const ProtectedRoute = ({ children, role }) => {
  const user = useTracker(() => Meteor.user());

  // Check if user is logged in
  if (!user) {
    return null; // Don't render anything for non-logged users
  }

  if (role && user.profile.role !== role) {
    return <div>Access denied. You do not have permission to view this page.</div>;
  }

  return children;
};

export default ProtectedRoute;
