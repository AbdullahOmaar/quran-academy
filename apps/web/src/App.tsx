import Landing from './screens/Landing';
import Login from './screens/Login';
import Profiles from './screens/Profiles';
import Demo from './screens/Demo';
import Booking from './screens/Booking';
import WirdRecord from './screens/WirdRecord';
import Account from './screens/Account';
import AdminTeachers from './screens/AdminTeachers';
import SessionRoom from './screens/SessionRoom';
import Guardian from './screens/Guardian';
import Wallet from './screens/Wallet';
import Admin from './admin/Admin';
import Secondary from './screens/Secondary';
import Tasks from './screens/Tasks';
import Gallery from './screens/Gallery';

// Query-string router for the standalone demo. Each route now renders the
// existing screen module instead of the former disconnected placeholder UI.
export default function App() {
  const query = new URLSearchParams(window.location.search);
  const page = query.has('login') ? 'login'
    : query.has('admin') ? 'admin'
    : query.has('profiles') || query.has('student') || query.has('teacher') || query.has('student-home') ? 'profiles'
    : query.has('demo') ? 'demo'
    : query.has('booking') ? 'booking'
    : query.has('wird-record') ? 'wird-record'
    : query.has('account') ? 'account'
    : query.has('admin-teachers') ? 'admin-teachers'
    : query.has('session') ? 'session'
    : query.has('guardian') ? 'guardian'
    : query.has('wallet') ? 'wallet'
    : query.has('notifications') ? 'notifications'
    : query.has('settings') ? 'settings'
    : query.has('help') ? 'help'
    : query.has('gallery') ? 'gallery'
    : query.has('task') ? 'task'
    : 'landing';

  switch (page) {
    case 'login': return <Login />;
    case 'admin': return <Admin />;
    case 'profiles': return <Profiles />;
    case 'demo': return <Demo />;
    case 'booking': return <Booking />;
    case 'wird-record': return <WirdRecord />;
    case 'account': return <Account />;
    case 'admin-teachers': return <AdminTeachers />;
    case 'session': return <SessionRoom />;
    case 'guardian': return <Guardian />;
    case 'wallet': return <Wallet />;
    case 'notifications': return <Secondary page="notifications" />;
    case 'settings': return <Secondary page="settings" />;
    case 'help': return <Secondary page="help" />;
    case 'gallery': return <Gallery />;
    case 'task': return <Tasks page={query.get('task') ?? ''} />;
    default: return <Landing />;
  }
}
