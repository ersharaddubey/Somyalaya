import React from 'react';
const ConceptHeader = ({
  isEditing
}) => <div className="mb-8">
    <span className="text-creamypeach font-bold text-[10px] uppercase tracking-[0.3em]">
      {isEditing ? 'Modification Grid Engine' : 'Creative Studio Editor'}
    </span>
    <h1 className="text-4xl font-bold tracking-tight text-greycarmine mt-1">
      {isEditing ? 'Sync Structural Changes' : 'Launch New Concept Design'}
    </h1>
  </div>;
export default ConceptHeader;
