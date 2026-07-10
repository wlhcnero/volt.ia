import { cond } from '../styles';
import { HomeIcon, MealsIcon, WorkoutIcon, CoachIcon, ProfileIcon } from './icons';

const ACTIVE = 'var(--ac,#C8FF3B)';
const INACTIVE = '#6E6E76';

function Tab({ Icon, label, active, onClick, testId }) {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      style={{
        flex: 1, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 4, color: active ? ACTIVE : INACTIVE, transition: 'color .2s', padding: 0,
      }}
    >
      <Icon />
      <span style={{ fontFamily: cond, fontWeight: 600, fontSize: 10, letterSpacing: 0.8 }}>{label}</span>
    </button>
  );
}

export default function TabBar({ derived, actions }) {
  if (!derived.showTabs) return null;
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 40, background: 'rgba(10,10,11,.88)',
      backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', borderTop: '1px solid #1D1D21',
      display: 'flex', padding: '10px 6px 24px',
    }}>
      <Tab testId="tab-home" Icon={HomeIcon} label="ACCUEIL" active={derived.isHome} onClick={actions.goHome} />
      <Tab testId="tab-meals" Icon={MealsIcon} label="REPAS" active={derived.isMeals} onClick={actions.goMeals} />
      <Tab testId="tab-workout" Icon={WorkoutIcon} label="ENTRAÎNEMENT" active={derived.isWorkout} onClick={actions.goWorkout} />
      <Tab testId="tab-coach" Icon={CoachIcon} label="COACH" active={derived.isCoach} onClick={actions.goCoach} />
      <Tab testId="tab-profile" Icon={ProfileIcon} label="PROFIL" active={derived.isProfile} onClick={actions.goProfile} />
    </div>
  );
}
