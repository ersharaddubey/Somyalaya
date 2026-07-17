import React from 'react';
import RepositoryHeader from './RepositoryHeader';
import RepositoryForm from './RepositoryForm';
import RepositoryBody from './RepositoryBody';
const RepositoryList = ({
  items = [],
  category,
  setCategory,
  handleEdit,
  handleDelete,
  onAddNew
}) => {
  const isPaletteStaging = category === 'PaletteStaging';
  return <div className="max-w-6xl mx-auto space-y-8">
      <RepositoryHeader isPaletteStaging={isPaletteStaging} onAddNew={onAddNew} />
      <RepositoryForm category={category} setCategory={setCategory} />
      <RepositoryBody items={items} isPaletteStaging={isPaletteStaging} onAddNew={onAddNew} onEdit={handleEdit} onDelete={handleDelete} />
    </div>;
};
export default RepositoryList;
