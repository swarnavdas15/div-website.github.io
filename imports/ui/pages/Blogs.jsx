import React, { useState, useEffect } from "react";
import { Meteor } from "meteor/meteor";
import { useTracker } from "meteor/react-meteor-data";
import { BlogsCollection } from '/imports/api/blogs/collection';
import BlogCard from '../components/BlogCard';
import '../styles/pages/blog.css';
import ProtectedRoute from '../components/ProtectedRoute';

const Blogs = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [userBlogs, setUserBlogs] = useState([]);
  const [showUserPosts, setShowUserPosts] = useState(false);

  // 🌟 Fetch logged-in user
  const user = useTracker(() => Meteor.user());
  const isAdmin = user && user.profile?.role === "admin";

  // 🌟 Subscribe to blogs publication
  const blogs = useTracker(() => {
    const subscription = Meteor.subscribe('blogs.list');
    return BlogsCollection.find({}, { sort: { createdAt: -1 } }).fetch();
  });

  // 🌟 Fetch user posts
  const userPosts = useTracker(() => {
    if (!user) return [];
    
    const subscription = Meteor.subscribe('blogs.userPosts');
    return BlogsCollection.find({ authorId: user._id }, { sort: { createdAt: -1 } }).fetch();
  });

  useEffect(() => {
    if (blogs) {
      setLoading(false);
    }
  }, [blogs]);

  const handleLike = async (blogId) => {
    try {
      await Meteor.callAsync('blogs.toggleLike', blogId);
    } catch (error) {
      console.error('Error liking blog:', error);
      alert('Please login to like blog posts.');
    }
  };

  const handleShare = async (blogId) => {
    try {
      await Meteor.callAsync('blogs.incrementShare', blogId);
    } catch (error) {
      console.error('Error sharing blog:', error);
    }
  };

  const handleView = (blogId) => {
    Meteor.call('blogs.incrementView', blogId);
    window.location.hash = `/blogs/${blogId}`;
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    try {
      setLoading(true);
      const results = await Meteor.callAsync('blogs.search', searchTerm);
      setUserBlogs(results);
      setShowUserPosts(false);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setUserBlogs([]);
    setShowUserPosts(false);
  };

  const displayBlogs = userBlogs.length > 0 ? userBlogs : blogs;

  const allTags = displayBlogs
    .flatMap(blog => blog.tags || [])
    .filter((tag, index, array) => array.indexOf(tag) === index);

  const filteredBlogs = selectedTag 
    ? displayBlogs.filter(blog => blog.tags && blog.tags.includes(selectedTag))
    : displayBlogs;

  return (
    <div className="blogs-page">
      <header className="blogs-header">
        <h1 className="blogs-title">Community Blogs</h1>
        <p className="blogs-subtitle">Share your thoughts, stories, and insights</p>
      </header>

      <div className="blogs-controls">
        <ProtectedRoute>
          {user && (
            <button 
              className="create-blog-btn"
              onClick={() => window.location.hash = '/blogs/create'}
            >
              ✍️ Write New Blog
            </button>
          )}
          
          <button 
            className={`my-blogs-btn ${showUserPosts ? 'active' : ''}`}
            onClick={() => {
              setShowUserPosts(true);
              setUserBlogs(userPosts);
              clearSearch();
            }}
          >
            📝 My Blogs ({userPosts.length})
          </button>
        </ProtectedRoute>

        <div className="blogs-search">
          <input
            type="text"
            placeholder="Search blogs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch}>🔍 Search</button>
          {searchTerm && <button onClick={clearSearch}>❌ Clear</button>}
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="blogs-filter">
          <h4>Filter by tags:</h4>
          <div className="tag-filters">
            <button 
              className={`tag-filter ${!selectedTag ? 'active' : ''}`}
              onClick={() => setSelectedTag('')}
            >
              All
            </button>
            {allTags.map((tag, index) => (
              <button
                key={index}
                className={`tag-filter ${selectedTag === tag ? 'active' : ''}`}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="blogs-loading">Loading blogs...</div>
      ) : filteredBlogs.length === 0 ? (
        <div className="blogs-empty">
          <h3>No blogs found</h3>
          <p>Be the first to write a blog post!</p>
        </div>
      ) : (
        <div className="blogs-grid">
          {filteredBlogs.map(blog => (
            <BlogCard
              key={blog._id}
              blog={blog}
              onLike={handleLike}
              onShare={handleShare}
              onView={handleView}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Blogs;