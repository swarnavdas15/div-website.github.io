import { Meteor } from 'meteor/meteor';
import { check } from 'meteor/check';
import { Blogs } from './collection';
import './collection.js';

Meteor.methods({
  'blogs.create'(blogData) {
    check(blogData, {
      title: String,
      content: String,
      excerpt: String,
      tags: Array,
      featuredImage: String
    });

    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to create a blog post.');
    }

    const user = Meteor.user();
    const tags = blogData.tags || [];
    const excerpt = blogData.excerpt || blogData.content.substring(0, 150) + '...';

    const blogId = Blogs.insert({
      title: blogData.title,
      content: blogData.content,
      excerpt: excerpt,
      authorId: user._id,
      authorName: user.profile?.name || user.username || user.emails?.[0]?.address,
      authorEmail: user.emails?.[0]?.address,
      featuredImage: blogData.featuredImage || '',
      tags: tags,
      status: 'published',
      views: 0,
      likes: 0,
      likedBy: [],
      shares: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: new Date()
    });

    return blogId;
  },

  'blogs.update'(blogId, updates) {
    check(blogId, String);
    check(updates, {
      title: String,
      content: String,
      excerpt: String,
      tags: Array,
      featuredImage: String,
      status: String
    });

    const blog = Blogs.findOne(blogId);
    if (!blog) {
      throw new Meteor.Error('blog-not-found', 'Blog post not found.');
    }

    if (blog.authorId !== Meteor.userId() && Meteor.user()?.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'You can only edit your own blog posts.');
    }

    const excerpt = updates.excerpt || updates.content.substring(0, 150) + '...';

    Blogs.update(blogId, {
      $set: {
        title: updates.title,
        content: updates.content,
        excerpt: excerpt,
        tags: updates.tags,
        featuredImage: updates.featuredImage || '',
        status: updates.status,
        updatedAt: new Date()
      }
    });

    return true;
  },

  'blogs.remove'(blogId) {
    check(blogId, String);

    const blog = Blogs.findOne(blogId);
    if (!blog) {
      throw new Meteor.Error('blog-not-found', 'Blog post not found.');
    }

    if (blog.authorId !== Meteor.userId() && Meteor.user()?.profile?.role !== 'admin') {
      throw new Meteor.Error('not-authorized', 'You can only delete your own blog posts.');
    }

    Blogs.remove(blogId);
    return true;
  },

  'blogs.incrementView'(blogId) {
    check(blogId, String);
    Blogs.update(blogId, {
      $inc: { views: 1 }
    });
  },

  'blogs.toggleLike'(blogId) {
    check(blogId, String);

    if (!Meteor.userId()) {
      throw new Meteor.Error('not-authorized', 'You must be logged in to like blog posts.');
    }

    const blog = Blogs.findOne(blogId);
    if (!blog) {
      throw new Meteor.Error('blog-not-found', 'Blog post not found.');
    }

    const userId = Meteor.userId();
    const likedBy = blog.likedBy || [];

    if (likedBy.includes(userId)) {
      // Unlike
      Blogs.update(blogId, {
        $pull: { likedBy: userId },
        $inc: { likes: -1 }
      });
    } else {
      // Like
      Blogs.update(blogId, {
        $addToSet: { likedBy: userId },
        $inc: { likes: 1 }
      });
    }

    return true;
  },

  'blogs.incrementShare'(blogId) {
    check(blogId, String);
    Blogs.update(blogId, {
      $inc: { shares: 1 }
    });
  },

  'blogs.search'(searchTerm) {
    check(searchTerm, String);

    const regex = new RegExp(searchTerm, 'i');
    return Blogs.find({
      $and: [
        { status: 'published' },
        {
          $or: [
            { title: regex },
            { content: regex },
            { tags: regex }
          ]
        }
      ]
    }, {
      sort: { createdAt: -1 },
      limit: 20
    }).fetch();
  }
});