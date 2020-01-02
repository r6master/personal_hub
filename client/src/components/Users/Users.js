import React from 'react';
import UsersTable from '../UsersTable/UsersTable';
import AddUserModal from '../Modal/AddUserModal';

const Users = () => {
  return (
    <>
      <UsersTable />
      <AddUserModal />
    </>
  );
};

export default Users;