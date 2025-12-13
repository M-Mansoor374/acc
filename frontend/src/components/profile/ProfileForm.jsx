import { memo } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';

const formFields = [
  { id: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
  { id: 'email', label: 'Email Address', type: 'email', placeholder: 'name@example.com' },
  { id: 'role', label: 'Role / Title', type: 'text', placeholder: 'e.g., Product Designer' },
  { id: 'location', label: 'Location', type: 'text', placeholder: 'City, Country' },
  { id: 'headline', label: 'Profile Headline', type: 'text', placeholder: 'Describe your focus' },
  {
    id: 'availability',
    label: 'Availability Message',
    type: 'text',
    placeholder: 'Share your current availability',
  },
];

const ProfileFormComponent = ({ formState, errors, onChange, onSubmit, onCancel, isSubmitting }) => (
  <motion.form
    onSubmit={onSubmit}
    className="flex flex-col gap-5 sm:gap-6 md:gap-7 rounded-2xl sm:rounded-3xl md:rounded-[32px] border border-purple/30 bg-gradient-to-br from-dark-light via-dark to-dark-light p-4 sm:p-6 md:p-8 lg:p-9 shadow-2xl shadow-purple/20 backdrop-blur-sm"
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    noValidate
  >
    <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-start md:justify-between">
      <div className="space-y-1.5 sm:space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-bright/10 border border-bright/20 px-3 sm:px-4 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.22em] md:tracking-[0.35em] text-bright">
          Control Panel
        </div>
        <h2 className="text-xl sm:text-2xl md:text-[1.9rem] font-semibold leading-tight text-white">
          Your Public Profile
        </h2>
        <p className="max-w-xl break-words text-xs sm:text-sm md:text-base text-light/80">
          Fine-tune how learners see you on Acceptopia. Changes stay local until you hit save.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <motion.button
          type="button"
          onClick={onCancel}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center justify-center rounded-xl sm:rounded-2xl border border-bright/30 bg-bright/10 px-4 sm:px-5 py-2 sm:py-2.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-bright/20 hover:border-bright/40 shadow-lg shadow-bright/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-bright focus-visible:ring-offset-2 focus-visible:ring-offset-dark"
        >
          Revert
        </motion.button>
        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-r from-bright via-purple to-purple-light px-4 sm:px-5 py-2 sm:py-2.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-white shadow-lg shadow-purple/40 transition disabled:cursor-not-allowed disabled:opacity-60 hover:shadow-purple/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2 focus-visible:ring-offset-dark"
        >
          {isSubmitting ? 'Saving...' : 'Save Profile'}
        </motion.button>
      </div>
    </div>

    <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
      {formFields.map((field) => (
        <motion.div key={field.id} whileHover={{ scale: 1.01 }} className="flex flex-col gap-1.5 sm:gap-2">
          <label htmlFor={field.id} className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-bright/80">
            {field.label}
          </label>
          <input
            id={field.id}
            name={field.id}
            type={field.type}
            placeholder={field.placeholder}
            value={formState[field.id]}
            onChange={(event) => onChange(field.id, event.target.value)}
            className={`rounded-xl sm:rounded-2xl border px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-light placeholder:text-light/40 focus:border-bright focus:outline-none focus:ring-2 focus:ring-bright focus:ring-offset-2 focus:ring-offset-dark transition ${
              errors[field.id]
                ? 'border-rose-500/60 bg-rose-500/10'
                : 'border-purple/20 bg-dark-light/60'
            }`}
          />
          {errors[field.id] && (
            <span className="text-[10px] sm:text-xs font-medium text-rose-300">{errors[field.id]}</span>
          )}
        </motion.div>
      ))}
    </div>

    <motion.div whileHover={{ scale: 1.01 }} className="flex flex-col gap-1.5 sm:gap-2">
      <label htmlFor="bio" className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-bright/80">
        Bio
      </label>
      <textarea
        id="bio"
        name="bio"
        rows={4}
        value={formState.bio}
        placeholder="Share your mission, approach, or current goals..."
        onChange={(event) => onChange('bio', event.target.value)}
        className={`rounded-xl sm:rounded-2xl border px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-light placeholder:text-light/40 focus:border-bright focus:outline-none focus:ring-2 focus:ring-bright focus:ring-offset-2 focus:ring-offset-dark transition ${
          errors.bio ? 'border-rose-500/60 bg-rose-500/10' : 'border-purple/20 bg-dark-light/60'
        }`}
      />
      {errors.bio && <span className="text-[10px] sm:text-xs font-medium text-rose-300">{errors.bio}</span>}
    </motion.div>

    <motion.div whileHover={{ scale: 1.01 }} className="flex flex-col gap-1.5 sm:gap-2">
      <label
        htmlFor="focusAreasInput"
        className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-bright/80"
      >
        Focus Areas
      </label>
      <input
        id="focusAreasInput"
        name="focusAreasInput"
        type="text"
        placeholder="e.g., Gamification, UX Research, Accessibility"
        value={formState.focusAreasInput}
        onChange={(event) => onChange('focusAreasInput', event.target.value)}
        className="rounded-xl sm:rounded-2xl border border-purple/20 bg-dark-light/60 px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-light placeholder:text-light/40 focus:border-bright focus:outline-none focus:ring-2 focus:ring-bright focus:ring-offset-2 focus:ring-offset-dark transition"
      />
      <span className="text-[10px] sm:text-xs text-light/60">
        Separate each area with a comma. These appear as tags on your public profile.
      </span>
    </motion.div>

    <motion.div
      whileHover={{ scale: 1.01 }}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl sm:rounded-2xl border border-purple/20 bg-dark-light/60 px-3 sm:px-4 py-3 backdrop-blur-sm"
    >
      <div>
        <p className="text-xs sm:text-sm font-semibold text-white">Availability Toggle</p>
        <p className="text-[10px] sm:text-xs text-light/60">
          Control if you&apos;re currently taking on new mentees or collaborations.
        </p>
      </div>
      <motion.button
        type="button"
        onClick={() => onChange('isAvailable', !formState.isAvailable)}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className={`inline-flex items-center justify-center rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-wide transition shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-purple focus-visible:ring-offset-2 focus-visible:ring-offset-dark ${
          formState.isAvailable
            ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-100 shadow-emerald-500/20'
            : 'border border-rose-500/60 bg-rose-500/15 text-rose-200 shadow-rose-500/20'
        }`}
      >
        {formState.isAvailable ? 'Available' : 'Busy'}
      </motion.button>
    </motion.div>
  </motion.form>
);

ProfileFormComponent.propTypes = {
  formState: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
    location: PropTypes.string,
    headline: PropTypes.string,
    bio: PropTypes.string,
    availability: PropTypes.string,
    focusAreasInput: PropTypes.string,
    isAvailable: PropTypes.bool,
  }).isRequired,
  errors: PropTypes.objectOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};

ProfileFormComponent.defaultProps = {
  isSubmitting: false,
};

export const ProfileForm = memo(ProfileFormComponent);
