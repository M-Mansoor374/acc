const mongoose = require('mongoose');

/**
 * Get admin database connection
 */
const getAdminDbConnection = async () => {
  if (!global.adminConnection) {
    const adminDbUrl = process.env.ADMIN_DB_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/acceptopia-admin';
    global.adminConnection = await mongoose.createConnection(adminDbUrl).asPromise();
  }
  return global.adminConnection;
};

/**
 * @desc    Get all published resources for users
 * @route   GET /api/resources
 * @access  Public
 */
const getPublishedResources = async (req, res) => {
  try {
    const adminConn = await getAdminDbConnection();
    const { category, type, search } = req.query;
    
    // Define resource schema
    const resourceSchema = new mongoose.Schema({
      title: String,
      description: String,
      type: String,
      category: String,
      content: String,
      fileUrl: String,
      thumbnail: String,
      isPremium: Boolean,
      isPublished: Boolean,
      publishedAt: Date,
      tags: [String],
      views: Number,
      downloads: Number,
      createdAt: Date,
      updatedAt: Date,
    }, { timestamps: true, collection: 'resources' });
    
    // Get or create model
    const Resource = adminConn.models.Resource || adminConn.model('Resource', resourceSchema);

    // Build query - only published resources
    const query = { isPublished: true };

    if (category) {
      query.category = category;
    }

    if (type) {
      query.type = type;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Find all published resources
    const resources = await Resource.find(query)
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    // Transform to match frontend format
    const formattedResources = resources.map((resource) => ({
      id: resource._id.toString(),
      title: resource.title,
      description: resource.description,
      category: resource.category,
      type: resource.type,
      format: resource.type === 'article' ? 'Article' : 
              resource.type === 'tool' ? 'Web App' :
              resource.type === 'guide' ? 'Playbook' :
              resource.type === 'video' ? 'Video' :
              resource.type === 'pdf' ? 'PDF' : 'Resource',
      readingTime: resource.type === 'article' || resource.type === 'guide' ? '10 min read' : 
                   resource.type === 'tool' ? 'Interactive' : 'N/A',
      author: 'Acceptopia Team',
      publishedAt: resource.publishedAt ? new Date(resource.publishedAt).toISOString().split('T')[0] : 
                   resource.createdAt ? new Date(resource.createdAt).toISOString().split('T')[0] : null,
      link: resource.fileUrl || resource.content || '#',
      ctaLabel: resource.type === 'tool' ? 'Launch Tool' : 
                resource.type === 'video' ? 'Watch Video' :
                resource.type === 'pdf' ? 'Download PDF' : 'View Resource',
      tags: resource.tags || [],
      isNew: resource.publishedAt && 
             (new Date() - new Date(resource.publishedAt)) < 30 * 24 * 60 * 60 * 1000, // New if published within 30 days
      isFeatured: false, // Can be added later if needed
      isPremium: resource.isPremium || false,
      engagementScore: Math.floor(Math.random() * 20) + 80, // Placeholder - can be calculated from views/downloads
      thumbnail: resource.thumbnail,
    }));

    res.status(200).json({
      success: true,
      message: 'Resources retrieved successfully',
      data: formattedResources,
    });
  } catch (error) {
    console.error('Error in getPublishedResources:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resources',
    });
  }
};

module.exports = {
  getPublishedResources,
};

