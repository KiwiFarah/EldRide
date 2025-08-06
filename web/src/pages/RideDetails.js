import React from 'react';
import { useParams } from 'react-router-dom';

const RideDetails = () => {
  const { id } = useParams();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Ride Details</h1>
        <p className="mt-2 text-gray-600">Ride #{id}</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-medium text-gray-900">Ride Information</h2>
        </div>
        <div className="card-body">
          <p className="text-gray-600">Detailed ride information will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default RideDetails;