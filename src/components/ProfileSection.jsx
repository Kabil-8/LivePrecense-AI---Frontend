// src/components/ProfileSection.jsx
import React from 'react';

const ProfileSection = ({ employee }) => {
  if (!employee) return <p>Loading profile...</p>;

  return (
    <div className=" text-black dark:text-white space-y-2">
      <p><strong>Name:</strong> {employee.first_name} {employee.last_name}</p>
      <p><strong>Email:</strong> {employee.email}</p>
      <p><strong>Phone:</strong> {employee.phone || 'N/A'}</p>
      <p><strong>Department:</strong> {employee.department_name || employee.department?.name || 'N/A'}</p>
      <p><strong>Designation:</strong> {employee.designation_title || employee.designation?.title || 'N/A'}</p>
      <p><strong>Gender:</strong> {employee.gender || 'N/A'}</p>
      <p><strong>DOB:</strong> {employee.date_of_birth || 'N/A'}</p>
      <p><strong>Marital Status:</strong> {employee.marital_status || 'N/A'}</p>
    </div>
  );
};

export default ProfileSection;
