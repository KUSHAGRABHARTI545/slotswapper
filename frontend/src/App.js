import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios'; // We still need axios, which you've already installed!

// --- API Service ---
// We've moved the logic from your 'services/api.js' file right in here
// to keep everything in one place.
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// This is the "magic" that adds your login token to every single request.
api.interceptors.request.use((config) => {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
    } catch (e) {
        console.error("Error parsing user from localStorage", e);
    }
    return config;
});

// All your API functions
const signup = (userData) => api.post('/auth/signup', userData);
const login = (userData) => api.post('/auth/login', userData);
const getMyEvents = () => api.get('/events');
const createEvent = (eventData) => api.post('/events', eventData);
const updateEventStatus = (id, status) => api.put(`/events/${id}/status`, { status });
const getSwappableSlots = () => api.get('/swap/swappable-slots');
const getSwapRequests = () => api.get('/swap/swap-requests');
const createSwapRequest = (data) => api.post('/swap/swap-request', data);
const respondToSwapRequest = (requestId, accept) => api.post(`/swap-response/${requestId}`, { accept });

// --- /API Service ---


// --- Cursor Particle Effect ---
// This is the "stars" or "bubbles" effect you wanted!

// 1. A custom hook to get the mouse position
function useMousePosition() {
    const [position, setPosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const updatePosition = (e) => {
            setPosition({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', updatePosition);
        return () => window.removeEventListener('mousemove', updatePosition);
    }, []);

    return position;
}

// 2. The particles component
function CursorParticles() {
    const { x, y } = useMousePosition();
    const numParticles = 15; // You can change this number

    return (
        <>
            {Array.from({ length: numParticles }).map((_, i) => (
                <div
                    key={i}
                    className="particle"
                    style={{
                        left: `${x}px`,
                        top: `${y}px`,
                        // This 'transitionDelay' is what makes the cool trail
                        transitionDelay: `${i * 0.02}s`, 
                    }}
                />
            ))}
        </>
    );
}

// --- /Cursor Particle Effect ---


// --- Re-usable Components ---

// A stylish gradient button
function GradientButton({ children, onClick, type = 'button', className = '', disabled = false }) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`w-full p-3 rounded-lg text-white font-bold transition-all duration-300 shadow-lg 
                        bg-gradient-to-r from-blue-600 to-cyan-500 
                        hover:from-blue-700 hover:to-cyan-600 hover:shadow-xl hover:scale-105 transform
                        focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75
                        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                        ${className}`}
        >
            {children}
        </button>
    );
}

// A stylish input field
function StyledInput(props) {
    // If the 'as' prop is 'select', render a select, otherwise render an input
    if (props.as === 'select') {
        return (
            <select {...props} className={`w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${props.className}`}>
                {props.children}
            </select>
        );
    }

    return (
        <input
            {...props}
            className={`w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${props.className}`}
        />
    );
}

// A generic "card" for holding content
function ContentCard({ children, className = '' }) {
    return (
        <div className={`bg-gray-800 bg-opacity-70 backdrop-blur-md rounded-xl shadow-2xl p-6 sm:p-8 ${className}`}>
            {children}
        </div>
    );
}

// A simple loading spinner
function Spinner() {
    return (
        <div className="flex justify-center items-center p-8">
            <div className="w-12 h-12 border-4 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
        </div>
    );
}

// --- /Re-usable Components ---


// --- Page Components ---
// We're defining all your "pages" as components inside this one file.

function LoginPage({ onLogin, onNavigate }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const { data } = await login({ email, password });
            onLogin(data);
            // We don't need to redirect; the main App component will do it.
        } catch (err) {
            setError('Login failed! Invalid email or password.');
            setIsLoading(false);
        }
    };

    return (
        <ContentCard className="max-w-md mx-auto">
            <h2 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                Welcome Back
            </h2>
            {error && <p className="text-red-400 text-center mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <StyledInput
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                />
                <StyledInput
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                />
                <GradientButton type="submit" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Login'}
                </GradientButton>
            </form>
            <p className="text-center text-gray-400 mt-6">
                Don't have an account?{' '}
                <button onClick={() => onNavigate('signup')} className="font-medium text-cyan-400 hover:text-cyan-300">
                    Sign up here
                </button>
            </p>
        </ContentCard>
    );
}

function SignUpPage({ onSignUp, onNavigate }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            const { data } = await signup({ name, email, password });
            onSignUp(data);
        } catch (err) {
            setError('Sign up failed! The email might already be in use.');
            setIsLoading(false);
        }
    };

    return (
        <ContentCard className="max-w-md mx-auto">
            <h2 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                Create Account
            </h2>
            {error && <p className="text-red-400 text-center mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                <StyledInput
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    required
                />
                <StyledInput
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                />
                <StyledInput
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                />
                <GradientButton type="submit" disabled={isLoading}>
                    {isLoading ? 'Creating...' : 'Sign Up'}
                </GradientButton>
            </form>
            <p className="text-center text-gray-400 mt-6">
                Already have an account?{' '}
                <button onClick={() => onNavigate('login')} className="font-medium text-cyan-400 hover:text-cyan-300">
                    Login here
                </button>
            </p>
        </ContentCard>
    );
}

function DashboardPage() {
    const [events, setEvents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Form state
    const [title, setTitle] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await getMyEvents();
            // Sort events by start time, newest first
            const sortedEvents = data.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
            setEvents(sortedEvents);
        } catch (err) {
            setError("Failed to fetch events.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const handleStatusChange = async (eventId, newStatus) => {
        try {
            await updateEventStatus(eventId, newStatus);
            fetchEvents(); // Re-fetch events to show the update
        } catch (err) {
            alert("Failed to update status.");
        }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        try {
            await createEvent({ title, startTime, endTime });
            setTitle('');
            setStartTime('');
            setEndTime('');
            fetchEvents();
        } catch (err) {
            alert("Failed to create event. Make sure start/end times are valid.");
        }
    };

    return (
        <div className="space-y-8">
            <ContentCard>
                <h2 className="text-2xl font-bold mb-4 text-cyan-300">Create New Event</h2>
                <form onSubmit={handleCreateEvent} className="space-y-4">
                    <StyledInput
                        type="text"
                        placeholder="Event Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Start Time</label>
                            <StyledInput
                                type="datetime-local"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">End Time</label>
                            <StyledInput
                                type="datetime-local"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <GradientButton type="submit">Create Event</GradientButton>
                </form>
            </ContentCard>

            <ContentCard>
                <h2 className="text-2xl font-bold mb-4 text-cyan-300">My Events</h2>
                {isLoading ? (
                    <Spinner />
                ) : error ? (
                    <p className="text-red-400">{error}</p>
                ) : events.length === 0 ? (
                    <p className="text-gray-400">You have no events. Create one above!</p>
                ) : (
                    <ul className="space-y-4">
                        {events.map(event => (
                            <li key={event._id} className="p-4 bg-gray-700 rounded-lg shadow-md">
                                <h3 className="text-xl font-semibold text-white">{event.title}</h3>
                                <p className="text-gray-300">From: {new Date(event.startTime).toLocaleString()}</p>
                                <p className="text-gray-300">To: {new Date(event.endTime).toLocaleString()}</p>
                                <p className="text-gray-300">Status: 
                                    <span className={`font-bold ml-2 ${
                                        event.status === 'SWAPPABLE' ? 'text-green-400' :
                                        event.status === 'SWAP_PENDING' ? 'text-yellow-400' : 'text-red-400'
                                    }`}>{event.status}</span>
                                </p>
                                <div className="mt-4 space-x-2">
                                    {event.status === 'BUSY' && (
                                        <GradientButton onClick={() => handleStatusChange(event._id, 'SWAPPABLE')} className="w-auto px-4 py-2 text-sm">Make Swappable</GradientButton>
                                    )}
                                    {event.status === 'SWAPPABLE' && (
                                        <button onClick={() => handleStatusChange(event._id, 'BUSY')} className="w-auto px-4 py-2 text-sm bg-gray-600 hover:bg-gray-500 rounded-lg font-medium transition">Make Busy</button>
                                    )}
                                    {event.status === 'SWAP_PENDING' && (
                                        <button className="w-auto px-4 py-2 text-sm bg-yellow-600 rounded-lg font-medium cursor-not-allowed" disabled>Pending Swap</button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </ContentCard>
        </div>
    );
}

function MarketplacePage() {
    const [swappableSlots, setSwappableSlots] = useState([]);
    const [mySwappableSlots, setMySwappableSlots] = useState([]);
    const [selectedMySlot, setSelectedMySlot] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchAllSlots = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data: theirSlots } = await getSwappableSlots();
            const sortedTheirSlots = theirSlots.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
            setSwappableSlots(sortedTheirSlots);
            
            const { data: myEvents } = await getMyEvents();
            const myAvailableSlots = myEvents.filter(e => e.status === 'SWAPPABLE');
            setMySwappableSlots(myAvailableSlots);

            if (myAvailableSlots.length > 0) {
                setSelectedMySlot(myAvailableSlots[0]._id);
            }
        } catch (err) {
            setError("Failed to fetch slots.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchAllSlots();
    }, [fetchAllSlots]);
    
    const handleRequestSwap = async (theirSlotId) => {
        if (mySwappableSlots.length === 0) {
            alert("You have no swappable slots to offer! Go to your dashboard to make one.");
            return;
        }
        if (!selectedMySlot) {
            alert("Please select one of your slots to offer.");
            return;
        }
        
        try {
            await createSwapRequest({ mySlotId: selectedMySlot, theirSlotId });
            alert("Swap request sent successfully!");
            fetchAllSlots(); // Refresh lists
        } catch (err) {
            alert("Failed to send swap request. The slot may no longer be available.");
        }
    };

    return (
        <ContentCard>
            <h2 className="text-2xl font-bold mb-4 text-cyan-300">Marketplace</h2>
            
            {mySwappableSlots.length > 0 && (
                <div className="p-4 bg-gray-700 rounded-lg mb-6">
                    <label htmlFor="my-slot-select" className="block text-sm font-medium text-gray-300 mb-2">Select your slot to offer:</label>
                    <StyledInput
                        as="select" // Use the 'as' prop to render a select
                        id="my-slot-select"
                        value={selectedMySlot} 
                        onChange={(e) => setSelectedMySlot(e.target.value)}
                    >
                        {mySwappableSlots.map(slot => (
                            <option key={slot._id} value={slot._id} className="bg-gray-800">
                                {slot.title} ({new Date(slot.startTime).toLocaleString()})
                            </option>
                        ))}
                    </StyledInput>
                </div>
            )}
            
            {mySwappableSlots.length === 0 && !isLoading && (
                <div className="p-4 bg-yellow-800 text-yellow-100 rounded-lg mb-6">
                    You have no swappable slots to offer. Go to your <span className="font-bold">Dashboard</span> to mark an event as "Swappable" first.
                </div>
            )}

            {isLoading ? (
                <Spinner />
            ) : error ? (
                <p className="text-red-400">{error}</p>
            ) : swappableSlots.length === 0 ? (
                <p className="text-gray-400">No swappable slots available right now.</p>
            ) : (
                <ul className="space-y-4">
                    {swappableSlots.map(slot => (
                        <li key={slot._id} className="p-4 bg-gray-700 rounded-lg shadow-md flex flex-col sm:flex-row justify-between sm:items-center">
                            <div>
                                <h3 className="text-xl font-semibold text-white">{slot.title}</h3>
                                <p className="text-gray-300">Owner: {slot.owner.name}</p>
                                <p className="text-gray-300">From: {new Date(slot.startTime).toLocaleString()}</p>
                                <p className="text-gray-300">To: {new Date(slot.endTime).toLocaleString()}</p>
                            </div>
                            <GradientButton 
                                onClick={() => handleRequestSwap(slot._id)} 
                                className="w-full sm:w-auto px-4 py-2 text-sm mt-4 sm:mt-0"
                                disabled={mySwappableSlots.length === 0}
                            >
                                Request Swap
                            </GradientButton>
                        </li>
                    ))}
                </ul>
            )}
        </ContentCard>
    );
}

function RequestsPage() {
    const [incoming, setIncoming] = useState([]);
    const [outgoing, setOutgoing] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchRequests = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data } = await getSwapRequests();
            setIncoming(data.incoming);
            setOutgoing(data.outgoing);
        } catch (err) {
            setError("Failed to fetch requests.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);
    
    const handleResponse = async (requestId, accept) => {
        try {
            await respondToSwapRequest(requestId, accept);
            alert(`Request has been ${accept ? 'accepted' : 'rejected'}`);
            fetchRequests(); // Refresh the lists
        } catch (err) {
            alert("Failed to respond to request.");
        }
    };

    if (isLoading) return <ContentCard><Spinner /></ContentCard>;
    if (error) return <ContentCard><p className="text-red-400">{error}</p></ContentCard>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ContentCard>
                <h2 className="text-2xl font-bold mb-4 text-cyan-300">Incoming Requests</h2>
                {incoming.length === 0 ? (
                    <p className="text-gray-400">You have no incoming swap requests.</p>
                ) : (
                    <ul className="space-y-4">
                        {incoming.map(req => (
                            <li key={req._id} className="p-4 bg-gray-700 rounded-lg shadow-md">
                               <p className="text-gray-300 mb-2"><strong className="text-white">{req.requester.name}</strong> wants to swap:</p>
                               <ul className="list-disc list-inside space-y-1 pl-2">
                                   <li className="text-red-300"><strong>Their Slot:</strong> "{req.requesterSlot.title}"</li>
                                   <li className="text-green-300"><strong>Your Slot:</strong> "{req.responderSlot.title}"</li>
                               </ul>
                               <div className="mt-4 space-x-2">
                                   <GradientButton onClick={() => handleResponse(req._id, true)} className="w-auto px-4 py-2 text-sm">Accept</GradientButton>
                                   <button onClick={() => handleResponse(req._id, false)} className="w-auto px-4 py-2 text-sm bg-gray-600 hover:bg-gray-500 rounded-lg font-medium transition">Reject</button>
                               </div>
                            </li>
                        ))}
                    </ul>
                )}
            </ContentCard>
            
            <ContentCard>
                <h2 className="text-2xl font-bold mb-4 text-cyan-300">Outgoing Requests</h2>
                {outgoing.length === 0 ? (
                    <p className="text-gray-400">You have no pending outgoing requests.</p>
                ) : (
                    <ul className="space-y-4">
                        {outgoing.map(req => (
                            <li key={req._id} className="p-4 bg-gray-700 rounded-lg shadow-md opacity-70">
                               <p className="text-gray-300 mb-2">You offered your "{req.requesterSlot.title}" for <strong className="text-white">{req.responder.name}</strong>'s "{req.responderSlot.title}"</p>
                               <p className="text-yellow-400 font-semibold">Status: Pending</p>
                            </li>
                        ))}
                    </ul>
                )}
            </ContentCard>
        </div>
    );
}


// --- The Main App Component ---
// This component manages which "page" is visible and holds the user's auth state.
function App() {
    // 'page' controls our "routing". It can be 'login', 'signup', 'dashboard', etc.
    const [page, setPage] = useState('login'); 
    const [user, setUser] = useState(null);

    // This runs once when the app first loads
    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
                setPage('dashboard'); // If we find a user, go straight to the dashboard
            }
        } catch (e) {
            console.error("Could not parse user from localStorage", e);
            localStorage.removeItem('user');
        }
    }, []);

    // --- Auth Functions ---
    const handleLogin = (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setPage('dashboard');
    };

    const handleSignUp = (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setPage('dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        setPage('login');
    };

    // --- Navigation ---
    const navigate = (targetPage) => {
        setPage(targetPage);
    };

    // This memoized function avoids re-rendering the nav bar unnecessarily
    const renderNav = useMemo(() => {
        if (!user) return null; // No nav bar if not logged in

        return (
            <nav className="bg-gray-800 bg-opacity-50 backdrop-blur-md p-4 flex flex-col sm:flex-row justify-between items-center rounded-lg m-4 sticky top-4 z-50 shadow-lg">
                <div className="text-xl font-bold text-white mb-4 sm:mb-0">
                    Slot<span className="text-cyan-400">Swapper</span>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={() => navigate('dashboard')}
                        className={`font-medium py-2 px-4 rounded-lg transition-colors ${page === 'dashboard' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => navigate('marketplace')}
                        className={`font-medium py-2 px-4 rounded-lg transition-colors ${page === 'marketplace' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
                    >
                        Marketplace
                    </button>
                    <button
                        onClick={() => navigate('requests')}
                        className={`font-medium py-2 px-4 rounded-lg transition-colors ${page === 'requests' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}
                    >
                        Requests
                    </button>
                </div>
                <GradientButton onClick={handleLogout} className="w-auto px-4 py-2 text-sm mt-4 sm:mt-0">
                    Logout
                </GradientButton>
            </nav>
        );
    }, [user, page]); // Only re-create this nav bar if 'user' or 'page' changes

    // This function decides which page component to show
    const renderPage = () => {
        // If the user is not logged in, only allow login/signup pages
        if (!user) {
            switch (page) {
                case 'login':
                    return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;
                case 'signup':
                    return <SignUpPage onSignUp={handleSignUp} onNavigate={navigate} />;
                default:
                    // If not logged in and not on login/signup, force to login
                    setPage('login'); 
                    return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;
            }
        }

        // If we get here, the user *is* logged in
        switch (page) {
            case 'dashboard':
                return <DashboardPage />;
            case 'marketplace':
                return <MarketplacePage />;
            case 'requests':
                return <RequestsPage />;
            default:
                // If logged in but on a weird page, default to dashboard
                setPage('dashboard');
                return <DashboardPage />;
        }
    };

    return (
        // This is the main container with the gradient background
        <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 to-blue-900 text-white font-sans selection:bg-cyan-300 selection:text-black">
            
            {/* These are the custom styles for the particles and animations */}
            <style>{`
                /* --- Particle Styles --- */
                .particle {
                    position: fixed;
                    left: 0;
                    top: 0;
                    width: 3px;
                    height: 3px;
                    background: #06b6d4; /* cyan-500 */
                    border-radius: 50%;
                    pointer-events: none;
                    opacity: 0;
                    transform: translate(-50%, -50%);
                    transition: transform 0.4s ease-out, opacity 0.4s ease-out;
                    z-index: 9999;
                }
                
                body:hover .particle {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 0.7;
                }

                /* --- Page Fade-in Animation --- */
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                .page-container {
                    animation: fadeIn 0.5s ease-out forwards;
                }

                /* --- Custom Scrollbar --- */
                ::-webkit-scrollbar {
                    width: 8px;
                }
                ::-webkit-scrollbar-track {
                    background: #2D3748; /* gray-800 */
                }
                ::-webkit-scrollbar-thumb {
                    background: #4299E1; /* blue-500 */
                    border-radius: 4px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: #3182CE; /* blue-600 */
                }
            `}</style>
            
            <CursorParticles />
            
            {renderNav}

            <main className="max-w-7xl mx-auto p-4 page-container">
                {renderPage()}
            </main>
        </div>
    );
}

export default App;