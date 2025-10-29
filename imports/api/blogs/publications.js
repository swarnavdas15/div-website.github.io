import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { Blogs } from './collection';

Meteor.publish('blogs.list', function() {
  return Blogs.find(
    { status: 'published' },
    {
      fields: {
        title: 1,
        content: 1,
        excerpt: 1,
        authorId: 1,
        authorName: 1,
        authorEmail: 1,
        featuredImage: 1,
        tags: 1,
        views: 1,
        likes: 1,
        shares: 1,
        createdAt: 1,
        publishedAt: 1
      },
      sort: { createdAt: -1 },
      limit: 20
    }
  );
});

Meteor.publish('blogs.single', function(blogId) {
  check(blogId, String);
  return Blogs.find(
    { _id: blogId, status: 'published' },
    {
      fields: {
        title: 1,
        content: 1,
        excerpt: 1,
        authorId: 1,
        authorName: 1,
        authorEmail: 1,
        featuredImage: 1,
        tags: 1,
        views: 1,
        likes: 1,
        shares: 1,
        createdAt: 1,
        publishedAt: 1
      }
    }
  );
});

Meteor.publish('blogs.userPosts', function() {
  if (!this.userId) {
    return this.ready();
  }

  return Blogs.find(
    { authorId: this.userId },
    {
      fields: {
        title: 1,
        content: 1,
        excerpt: 1,
        authorId: 1,
        authorName: 1,
        authorEmail: 1,
        featuredImage: 1,
        tags: 1,
        status: 1,
        views: 1,
        likes: 1,
        shares: 1,
        createdAt: 1,
        updatedAt: 1,
        publishedAt: 1
      },
      sort: { createdAt: -1 }
    }
  );
});

Meteor.publish('blogs.admin', async function() {
  const user = await Meteor.userAsync();
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }

  return Blogs.find(
    {},
    {
      sort: { createdAt: -1 }
    }
  );
});

// Admin publication for all blogs
Meteor.publish('blogs.all', function() {
  if (!this.userId) return this.ready();
  
  const user = Meteor.users.findOne(this.userId);
  if (!user || !user.profile || user.profile.role !== 'admin') {
    return this.ready();
  }
  
  return Blogs.find(
    {},
    {
      sort: { createdAt: -1 },
      fields: {
        title: 1,
        content: 1,
        excerpt: 1,
        authorId: 1,
        authorName: 1,
        authorEmail: 1,
        featuredImage: 1,
        tags: 1,
        views: 1,
        likes: 1,
        shares: 1,
        status: 1,
        createdAt: 1,
        updatedAt: 1,
        publishedAt: 1
      }
    }
  );
});
