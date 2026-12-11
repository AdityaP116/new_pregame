import { useExperienceStore } from '../store/useExperienceStore';

export function useScrollProgress() {
  return useExperienceStore((state) => state.scrollProgress);
}