import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './components/AuthProvider';
import { PrivateRoute } from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import { BooksList } from './pages/BooksList';
import { BookDetail } from './pages/BookDetail';
import { AdminArea } from './pages/AdminArea';
import { BorrowReturn } from './pages/BorrowReturn';
import { BorrowHistory } from './pages/BorrowHistory';
import { Navbar } from './components/Navbar';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<BooksList />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              {/* <Route path="/admin" element={<AdminArea />} /> */}
              <Route path="/admin" element={
                <PrivateRoute adminOnly>
                  <AdminArea />
                </PrivateRoute>
              } />
              <Route path="/borrow" element={
                <PrivateRoute>
                  <BorrowReturn />
                </PrivateRoute>
              } />
              <Route path="/history" element={
                <PrivateRoute>
                  <BorrowHistory />
                </PrivateRoute>
              } />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
