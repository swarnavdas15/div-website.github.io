import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';

import App from '/imports/ui/App';
import Member from '/imports/ui/pages/Member';
import AdminPanel from '/imports/ui/pages/AdminPanel';
import Login from '/imports/ui/pages/Login';
import Registration from '/imports/ui/pages/export default function Registration';

const AppRoutes = () => {
  const user = useTracker(() => Meteor.user());
  const isAdmin = useTracker(() => {
    const user = Meteor.user();
    return user && user.profile && user.profile.role === 'admin';
  });

  return (
    <Router>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />
        {user && (
          <>
            <Route path="/member" element={<Member />} />
            {isAdmin && <Route path="/admin" element={<AdminPanel />} />}
          </>
        )}
      </Routes>
    </Router>
  );
};

export default AppRoutes;
