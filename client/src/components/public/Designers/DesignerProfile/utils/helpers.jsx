import { API_BASE } from './constants';

export const imgSrc = (url) => {
  if (!url || url.trim() === '') return null;
  return url.startsWith('http') ? url : `${API_BASE}${url}`;
};

export const scrollToProject = (index) => {
  const element = document.getElementById(`project-case-${index}`);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};
