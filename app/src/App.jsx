import { useVoltApp } from './state/useVoltApp';
import { useAuth } from './state/useAuth';
import Onboarding from './screens/Onboarding';
import Generating from './screens/Generating';
import Dashboard from './screens/Dashboard';
import Meals from './screens/Meals';
import Workout from './screens/Workout';
import Coach from './screens/Coach';
import Profile from './screens/Profile';
import ShoppingList from './screens/ShoppingList';
import Auth from './screens/Auth';
import TabBar from './components/TabBar';
import RestTimer from './components/RestTimer';
import AddFoodModal from './components/AddFoodModal';
import WeightLogModal from './components/WeightLogModal';
import PantryModal from './components/PantryModal';

// Display name: the prénom given at signup, falling back to the email
// prefix for accounts created before that field existed.
function nameFromUser(user) {
  if (!user) return 'Thomas';
  const prenom = user.user_metadata?.prenom?.trim();
  if (prenom) return prenom.charAt(0).toUpperCase() + prenom.slice(1);
  if (!user.email) return 'Thomas';
  const prefix = user.email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return prefix ? prefix.charAt(0).toUpperCase() + prefix.slice(1) : 'Thomas';
}

export default function App() {
  const auth = useAuth();
  const { state, derived, actions } = useVoltApp({ userName: nameFromUser(auth.user), user: auth.user });

  const signOut = async () => {
    await auth.signOut();
    actions.resetLocal();
  };

  const showAuth = auth.cloudEnabled && auth.ready && !auth.user;
  const booting = auth.cloudEnabled && !auth.ready;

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
        {booting && null}
        {showAuth && <Auth auth={auth} />}
        {!booting && !showAuth && (
          <>
            {derived.isOnboarding && <Onboarding state={state} derived={derived} actions={actions} />}
            {derived.isGenerating && <Generating derived={derived} />}
            {derived.isHome && <Dashboard derived={derived} actions={actions} />}
            {derived.isMeals && <Meals derived={derived} actions={actions} />}
            {derived.isWorkout && <Workout derived={derived} actions={actions} />}
            {derived.isCoach && <Coach derived={derived} actions={actions} />}
            {derived.isProfile && <Profile state={state} derived={derived} actions={actions} auth={auth} onSignOut={signOut} />}
            {derived.isShopping && <ShoppingList derived={derived} actions={actions} />}

            <RestTimer derived={derived} actions={actions} />
            <TabBar derived={derived} actions={actions} />
            <AddFoodModal derived={derived} actions={actions} />
            <WeightLogModal derived={derived} actions={actions} />
            <PantryModal derived={derived} actions={actions} />
          </>
        )}
      </div>
    </div>
  );
}
