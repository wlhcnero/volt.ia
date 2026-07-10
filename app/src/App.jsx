import { useVoltApp } from './state/useVoltApp';
import Onboarding from './screens/Onboarding';
import Generating from './screens/Generating';
import Dashboard from './screens/Dashboard';
import Meals from './screens/Meals';
import Workout from './screens/Workout';
import Coach from './screens/Coach';
import Profile from './screens/Profile';
import ShoppingList from './screens/ShoppingList';
import TabBar from './components/TabBar';
import RestTimer from './components/RestTimer';
import AddFoodModal from './components/AddFoodModal';
import WeightLogModal from './components/WeightLogModal';
import PantryModal from './components/PantryModal';

const USER_NAME = 'Thomas';

export default function App() {
  const { state, derived, actions } = useVoltApp({ userName: USER_NAME });

  return (
    <div
      style={{
        '--ac': derived.accent,
        minHeight: '100dvh',
        display: 'flex',
        justifyContent: 'center',
        background: '#050506',
        backgroundImage: 'radial-gradient(640px 480px at 50% 42%, color-mix(in oklab, var(--ac,#C8FF3B) 6%, transparent), transparent 72%)',
        fontFamily: "'Barlow',sans-serif",
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 480,
          minHeight: '100dvh',
          background: '#0A0A0B',
          color: '#F2F2F3',
          overflow: 'hidden',
        }}
      >
        {derived.isOnboarding && <Onboarding state={state} derived={derived} actions={actions} />}
        {derived.isGenerating && <Generating derived={derived} />}
        {derived.isHome && <Dashboard derived={derived} actions={actions} />}
        {derived.isMeals && <Meals derived={derived} actions={actions} />}
        {derived.isWorkout && <Workout derived={derived} actions={actions} />}
        {derived.isCoach && <Coach derived={derived} actions={actions} />}
        {derived.isProfile && <Profile state={state} derived={derived} actions={actions} />}
        {derived.isShopping && <ShoppingList derived={derived} actions={actions} />}

        <RestTimer derived={derived} actions={actions} />
        <TabBar derived={derived} actions={actions} />
        <AddFoodModal derived={derived} actions={actions} />
        <WeightLogModal derived={derived} actions={actions} />
        <PantryModal derived={derived} actions={actions} />
      </div>
    </div>
  );
}
