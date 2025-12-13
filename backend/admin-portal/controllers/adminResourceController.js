import Resource from '../models/Resource.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Create new resource
 * @route   POST /api/admin/resources
 * @access  Private/Admin
 */
export const createResource = asyncHandler(async (req, res) => {
  const { title, description, type, category, content, fileUrl, thumbnail, isPremium, isPublished, tags } = req.body;

  if (!title || !type || !category) {
    return res.status(400).json({
      success: false,
      message: 'Title, type, and category are required',
    });
  }

  // Handle file upload if present
  let fileUrlFinal = fileUrl;
  let thumbnailFinal = thumbnail;

  if (req.files) {
    if (req.files.resource && req.files.resource[0]) {
      fileUrlFinal = `/uploads/resources/${req.files.resource[0].filename}`;
    }
    if (req.files.thumbnail && req.files.thumbnail[0]) {
      thumbnailFinal = `/uploads/thumbnails/${req.files.thumbnail[0].filename}`;
    }
  }

  const resource = await Resource.create({
    title,
    description,
    type,
    category,
    content,
    fileUrl: fileUrlFinal,
    thumbnail: thumbnailFinal,
    isPremium: isPremium || false,
    isPublished: isPublished || false,
    publishedAt: isPublished ? new Date() : null,
    tags: tags || [],
    createdBy: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: 'Resource created successfully',
    data: resource,
  });
});

/**
 * @desc    Get all resources
 * @route   GET /api/admin/resources
 * @access  Private/Admin
 */
export const getAllResources = asyncHandler(async (req, res) => {
  const { type, category, isPremium, search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (type) query.type = type;
  if (category) query.category = category;
  if (isPremium !== undefined) query.isPremium = isPremium === 'true';
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const resources = await Resource.find(query)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Resource.countDocuments(query);

  res.status(200).json({
    success: true,
    count: resources.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: resources,
  });
});

/**
 * @desc    Get single resource by ID
 * @route   GET /api/admin/resources/:id
 * @access  Private/Admin
 */
export const getResourceById = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id).populate('createdBy', 'name email');

  if (!resource) {
    return res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  }

  res.status(200).json({
    success: true,
    data: resource,
  });
});

/**
 * @desc    Update resource
 * @route   PATCH /api/admin/resources/:id
 * @access  Private/Admin
 */
export const updateResource = asyncHandler(async (req, res) => {
  const { title, description, type, category, content, fileUrl, thumbnail, isPremium, isPublished, tags } = req.body;

  const resource = await Resource.findById(req.params.id);

  if (!resource) {
    return res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  }

  // Handle file upload if present
  if (req.files) {
    if (req.files.resource && req.files.resource[0]) {
      resource.fileUrl = `/uploads/resources/${req.files.resource[0].filename}`;
    }
    if (req.files.thumbnail && req.files.thumbnail[0]) {
      resource.thumbnail = `/uploads/thumbnails/${req.files.thumbnail[0].filename}`;
    }
  }

  if (title !== undefined) resource.title = title;
  if (description !== undefined) resource.description = description;
  if (type !== undefined) resource.type = type;
  if (category !== undefined) resource.category = category;
  if (content !== undefined) resource.content = content;
  if (fileUrl !== undefined && !req.file) resource.fileUrl = fileUrl;
  if (thumbnail !== undefined && !req.file) resource.thumbnail = thumbnail;
  if (isPremium !== undefined) resource.isPremium = isPremium;
  if (isPublished !== undefined) {
    resource.isPublished = isPublished;
    if (isPublished && !resource.publishedAt) {
      resource.publishedAt = new Date();
    } else if (!isPublished) {
      resource.publishedAt = null;
    }
  }
  if (tags !== undefined) resource.tags = tags;

  await resource.save();

  res.status(200).json({
    success: true,
    message: 'Resource updated successfully',
    data: resource,
  });
});

/**
 * @desc    Delete resource
 * @route   DELETE /api/admin/resources/:id
 * @access  Private/Admin
 */
export const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);

  if (!resource) {
    return res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  }

  await Resource.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Resource deleted successfully',
  });
});

/**
 * @desc    Toggle publish status
 * @route   PATCH /api/admin/resources/:id/publish
 * @access  Private/Admin
 */
export const togglePublish = asyncHandler(async (req, res) => {
  const resource = await Resource.findById(req.params.id);

  if (!resource) {
    return res.status(404).json({
      success: false,
      message: 'Resource not found',
    });
  }

  resource.isPublished = !resource.isPublished;
  if (resource.isPublished && !resource.publishedAt) {
    resource.publishedAt = new Date();
  } else if (!resource.isPublished) {
    resource.publishedAt = null;
  }

  await resource.save();

  res.status(200).json({
    success: true,
    message: `Resource ${resource.isPublished ? 'published' : 'unpublished'} successfully`,
    data: resource,
  });
});

