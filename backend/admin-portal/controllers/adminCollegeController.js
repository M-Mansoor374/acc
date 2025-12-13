import College from '../models/College.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Create new college
 * @route   POST /api/admin/colleges
 * @access  Private/Admin
 */
export const createCollege = asyncHandler(async (req, res) => {
  const {
    name,
    country,
    city,
    cost,
    acceptanceDifficulty,
    acceptanceRate,
    ranking,
    worldRanking,
    majorCompatibility,
    programs,
    requirements,
    website,
    logo,
  } = req.body;

  if (!name || !country || !cost?.tuition || acceptanceDifficulty === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Name, country, cost (tuition), and acceptance difficulty are required',
    });
  }

  const college = await College.create({
    name,
    country,
    city,
    cost: {
      tuition: parseFloat(cost.tuition),
      currency: cost.currency || 'USD',
    },
    acceptanceDifficulty,
    acceptanceRate: acceptanceRate ? parseFloat(acceptanceRate) : undefined,
    ranking: ranking ? parseInt(ranking) : undefined,
    worldRanking: worldRanking ? parseInt(worldRanking) : undefined,
    majorCompatibility: majorCompatibility || [],
    programs: programs || [],
    requirements: requirements || {},
    website,
    logo,
  });

  res.status(201).json({
    success: true,
    message: 'College created successfully',
    data: college,
  });
});

/**
 * @desc    Get all colleges
 * @route   GET /api/admin/colleges
 * @access  Private/Admin
 */
export const getAllColleges = asyncHandler(async (req, res) => {
  const { country, search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (country) query.country = country;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const colleges = await College.find(query)
    .sort({ ranking: 1, name: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await College.countDocuments(query);

  res.status(200).json({
    success: true,
    count: colleges.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: colleges,
  });
});

/**
 * @desc    Get single college by ID
 * @route   GET /api/admin/colleges/:id
 * @access  Private/Admin
 */
export const getCollegeById = asyncHandler(async (req, res) => {
  const college = await College.findById(req.params.id);

  if (!college) {
    return res.status(404).json({
      success: false,
      message: 'College not found',
    });
  }

  res.status(200).json({
    success: true,
    data: college,
  });
});

/**
 * @desc    Update college
 * @route   PATCH /api/admin/colleges/:id
 * @access  Private/Admin
 */
export const updateCollege = asyncHandler(async (req, res) => {
  const {
    name,
    country,
    city,
    cost,
    acceptanceDifficulty,
    acceptanceRate,
    ranking,
    worldRanking,
    majorCompatibility,
    programs,
    requirements,
    website,
    logo,
  } = req.body;

  const college = await College.findById(req.params.id);

  if (!college) {
    return res.status(404).json({
      success: false,
      message: 'College not found',
    });
  }

  if (name !== undefined) college.name = name;
  if (country !== undefined) college.country = country;
  if (city !== undefined) college.city = city;
  if (cost !== undefined) {
    college.cost = {
      tuition: cost.tuition ? parseFloat(cost.tuition) : college.cost.tuition,
      currency: cost.currency || college.cost.currency || 'USD',
    };
  }
  if (acceptanceDifficulty !== undefined) college.acceptanceDifficulty = acceptanceDifficulty;
  if (acceptanceRate !== undefined) college.acceptanceRate = parseFloat(acceptanceRate);
  if (ranking !== undefined) college.ranking = ranking ? parseInt(ranking) : undefined;
  if (worldRanking !== undefined) college.worldRanking = worldRanking ? parseInt(worldRanking) : undefined;
  if (majorCompatibility !== undefined) college.majorCompatibility = majorCompatibility;
  if (programs !== undefined) college.programs = programs;
  if (requirements !== undefined) college.requirements = { ...college.requirements, ...requirements };
  if (website !== undefined) college.website = website;
  if (logo !== undefined) college.logo = logo;

  await college.save();

  res.status(200).json({
    success: true,
    message: 'College updated successfully',
    data: college,
  });
});

/**
 * @desc    Delete college
 * @route   DELETE /api/admin/colleges/:id
 * @access  Private/Admin
 */
export const deleteCollege = asyncHandler(async (req, res) => {
  const college = await College.findById(req.params.id);

  if (!college) {
    return res.status(404).json({
      success: false,
      message: 'College not found',
    });
  }

  await College.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'College deleted successfully',
  });
});

/**
 * @desc    Bulk upload colleges (CSV/JSON)
 * @route   POST /api/admin/colleges/bulk
 * @access  Private/Admin
 */
export const bulkUploadColleges = asyncHandler(async (req, res) => {
  const { colleges } = req.body; // Array of college objects

  if (!Array.isArray(colleges) || colleges.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Colleges array is required',
    });
  }

  const createdColleges = await College.insertMany(colleges, { ordered: false });

  res.status(201).json({
    success: true,
    message: `${createdColleges.length} colleges created successfully`,
    count: createdColleges.length,
    data: createdColleges,
  });
});

