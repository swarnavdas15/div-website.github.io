import React from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';

import App from '/imports/ui/App';
import Member from '/imports/ui/pages/Member';
import AdminPanel from '/imports/ui/pages/AdminPanel';
import Login from '/imports/ui/pages/Login';
import Registration from '/imports/ui/pages/Registration';
import ProtectedRoute from '/imports/ui/components/ProtectedRoute';

const AppRoutes = () => {
  const user = useTracker(() => Meteor.user());

  const renderPage = () => {
    const hash = window.location.hash.substring(1);
    if (hash === 'member') {
      return user ? <Member /> : <App />;
    } else if (hash === 'admin') {
      return user && user.profile && user.profile.role === 'admin' ? <AdminPanel /> : <App />;
    } else {
      return <App />;
    }
  };

  return renderPage();
};

export default AppRoutes;
