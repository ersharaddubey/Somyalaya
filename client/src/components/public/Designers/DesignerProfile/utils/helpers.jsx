import { API_BASE } from './constants';
import { optimizeImage } from '../../../../../utils/media';
export const imgSrc = url => {
  if (!url || url.trim() === '') return null;
  return url.startsWith('http') ? optimizeImage(url) : `${API_BASE}${url}`;
};
export const scrollToProject = index => {
  const element = document.getElementById(`project-case-${index}`);
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
};

export const slugify = str => {
  return (str || '')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};