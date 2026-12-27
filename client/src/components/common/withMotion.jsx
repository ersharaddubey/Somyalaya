import { LazyMotion } from 'framer-motion';

const loadFeatures = () => import('./motionFeatures').then(r => r.default);

export default function withMotion(Component) {
  return function WithMotion(props) {
    return <LazyMotion features={loadFeatures} strict><Component {...props} /></LazyMotion>;
  };
}
