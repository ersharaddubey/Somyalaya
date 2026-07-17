import React from 'react';
import ConceptHeader from './ConceptHeader';
import ConceptBody from './ConceptBody';
import ConceptForm from './ConceptForm';
const CreateConcept = ({
  formData,
  setFormData,
  category,
  setCategory,
  file,
  setFile,
  currentImagePreview,
  isEditing,
  handleSubmit
}) => <div className="max-w-4xl bg-babyblossom rounded-[2.5rem] p-10 shadow-sm border border-onionwhite/60 mx-auto mt-6">
    <ConceptHeader isEditing={isEditing} />
    <ConceptForm formData={formData} setFormData={setFormData} isEditing={isEditing} onSubmit={handleSubmit}>
      <ConceptBody category={category} setCategory={setCategory} file={file} setFile={setFile} isEditing={isEditing} currentImagePreview={currentImagePreview} />
    </ConceptForm>
  </div>;
export default CreateConcept;
