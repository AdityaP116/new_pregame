import { useExperienceStore } from '../store/useExperienceStore';

export function useScrollVelocity() {
  return useExperienceStore((state) => state.scrollVelocity);
}