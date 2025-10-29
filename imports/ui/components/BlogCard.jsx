import React from 'react';
import { Meteor } from 'meteor/meteor';
import { useTracker } from 'meteor/react-meteor-data';

const BlogCard = ({ blog, onLike, onShare, onView }) => {
  const user = useTracker(() => Meteor.user());
  const isLiked = user && blog.likedBy && blog.likedBy.includes(user._id);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleLike = () => {
    onLike(blog._id);
  };

  const handleShare = () => {
    onShare(blog._id);
    if (navigator.share) {
      navigator.share({
        title: blog.title,
        text: blog.excerpt,
        url: window.location.origin + '/blogs/' + blog._id
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.origin + '/blogs/' + blog._id);
      alert('Link copied to clipboard!');
    }
  };

  const handleView = () => {
    onView(blog._id);
    window.location.hash = `/blogs/${blog._id}`;
  };

  return (
    <div className="blog-card">
      {blog.featuredImage && (
        <div className="blog-featured-image" onClick={handleView}>
          <img src={blog.featuredImage} alt={blog.title} />
        </div>
      )}
      
      <div className="blog-content">
        <div className="blog-meta">
          <span className="blog-author">By {blog.authorName}</span>
          <span className="blog-date">{formatDate(blog.createdAt)}</span>
        </div>
        
        <h3 className="blog-title" onClick={handleView}>
          {blog.title}
        </h3>
        
        <p className="blog-excerpt">
          {blog.excerpt}
        </p>
        
        {blog.tags && blog.tags.length > 0 && (
          <div className="blog-tags">
            {blog.tags.map((tag, index) => (
              <span key={index} className="blog-tag">{tag}</span>
            ))}
          </div>
        )}
        
        <div className="blog-actions">
          <button className="blog-action-btn like-btn" onClick={handleLike}>
            <span className="heart-icon">{isLiked ? '❤️' : '🤍'}</span>
            <span>{blog.likes || 0}</span>
          </button>
          
          <button className="blog-action-btn share-btn" onClick={handleShare}>
            <span className="share-icon">📤</span>
            <span>{blog.shares || 0}</span>
          </button>
          
          <button className="blog-action-btn view-btn" onClick={handleView}>
            <span className="view-icon">👁️</span>
            <span>{blog.views || 0}</span>
          </button>
          
          <button className="read-more-btn" onClick={handleView}>
            Read More
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;