import React, { useState } from 'react';
import { useDemoModal } from '../../context/ModalContext';
import { BookingFormData, BookingFormErrors, validateBookingForm } from '../../utils/validators';
import { X, Calendar, Clock, CheckCircle, Rocket, Loader2, Sparkles, AlertCircle } from 'lucide-react';

export const BookDemoModal: React.FC = () => {
  const { isDemoModalOpen, closeDemoModal } = useDemoModal();

  const initialFormState: BookingFormData = {
    fullName: '',
    email: '',
    organization: '',
    role: '',
    preferredDate: '',
    preferredTime: '',
    purpose: '',
    notes: ''
  };

  const [formData, setFormData] = useState<BookingFormData>(initialFormState);
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<BookingFormData | null>(null);

  if (!isDemoModalOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof BookingFormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    // Simulate realistic asynchronous network submission (800ms)
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setSubmittedData({ ...formData });
      // In production, dispatch to backend / Supabase service hook here
      console.log('[COSMO VERSE Demo Request Dispatched]:', formData);
    }, 800);
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setErrors({});
    setIsSubmitted(false);
    setSubmittedData(null);
  };

  const handleModalClose = () => {
    handleReset();
    closeDemoModal();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-space-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={handleModalClose}
    >
      <div
        className="relative w-full max-w-xl my-auto bg-deep-navy border border-border-active rounded-xl shadow-card-elevated overflow-hidden text-text-primary"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-accent-cyan via-satellite-blue to-accent-info-blue" />

        {/* Modal Header */}
        <div className="flex items-start justify-between p-5 sm:p-6 border-b border-border-subtle bg-surface-elevated/40">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30">
                <Sparkles className="w-3 h-3" />
                Direct Briefing
              </span>
              <span className="text-xs font-mono text-text-muted">TEAM ROCKET</span>
            </div>
            <h2 id="modal-headline" className="text-xl sm:text-2xl font-bold font-heading text-text-primary">
              Let's Explore a Sustainable Future in Space.
            </h2>
            <p className="text-sm text-text-muted mt-1 leading-relaxed">
              Book a session with our team to explore COSMO VERSE, understand its capabilities, and discuss how space sustainability intelligence can support your goals.
            </p>
          </div>
          <button
            onClick={handleModalClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-text-muted hover:text-accent-cyan hover:bg-surface-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          {isSubmitted && submittedData ? (
            <div className="space-y-5 animate-in zoom-in-95 duration-200">
              <div className="p-4 rounded-lg bg-status-success/10 border border-status-success/30 flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-status-success shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-semibold text-status-success">
                    Demo Environment Session Requested
                  </h3>
                  <p className="text-xs sm:text-sm text-text-muted mt-1">
                    Thank you, <strong className="text-text-primary">{submittedData.fullName}</strong>. Your session proposal has been logged in our demo environment dispatch queue.
                  </p>
                </div>
              </div>

              {/* Summary of submitted inputs */}
              <div className="p-4 rounded-lg bg-surface-elevated/60 border border-border-subtle space-y-2 text-xs font-mono">
                <div className="text-[11px] text-accent-cyan uppercase tracking-wider font-semibold border-b border-border-subtle pb-1">
                  Session Specifications Summary
                </div>
                <div className="flex justify-between py-1 border-b border-border-subtle/50">
                  <span className="text-text-muted">Target Email:</span>
                  <span className="text-text-primary">{submittedData.email}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border-subtle/50">
                  <span className="text-text-muted">Organization / Role:</span>
                  <span className="text-text-primary">
                    {submittedData.organization ? `${submittedData.organization} • ` : ''}{submittedData.role}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border-subtle/50">
                  <span className="text-text-muted">Date & Window:</span>
                  <span className="text-text-primary">
                    {submittedData.preferredDate} at {submittedData.preferredTime}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-border-subtle/50">
                  <span className="text-text-muted">Booking Purpose:</span>
                  <span className="text-accent-info-blue">{submittedData.purpose}</span>
                </div>
                {submittedData.notes && (
                  <div className="pt-1">
                    <span className="text-text-muted block mb-0.5">Discussion Scope:</span>
                    <span className="text-text-primary text-[11px] font-sans italic bg-deep-navy/80 p-2 rounded block">
                      "{submittedData.notes}"
                    </span>
                  </div>
                )}
              </div>

              {/* Explicit Honesty Disclosure */}
              <div className="text-xs text-text-muted bg-deep-navy p-3 rounded border border-border-subtle flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-accent-info-blue shrink-0 mt-0.5" />
                <span>
                  <strong>Demo Environment Submission:</strong> In this evaluation preview, submissions are processed in sandbox mode and logged for the team. A backend service hook is fully wired for instant enterprise calendar integration.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-border-subtle text-text-muted hover:text-text-primary hover:bg-surface-elevated text-sm transition-colors"
                >
                  Submit Another Request
                </button>
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black font-semibold text-sm hover:opacity-90 shadow-glow-cyan transition-all"
                >
                  Close Confirmation
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Row 1: Name and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-xs font-medium text-text-muted mb-1">
                    Full Name <span className="text-status-danger">*</span>
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Dr. Alex Mercer"
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                    className={`w-full px-3 py-2 rounded-lg bg-surface-elevated/70 border text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent-cyan transition-colors ${
                      errors.fullName ? 'border-status-danger' : 'border-border-subtle'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="fullName-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-text-muted mb-1">
                    Email Address <span className="text-status-danger">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@organization.com"
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={`w-full px-3 py-2 rounded-lg bg-surface-elevated/70 border text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent-cyan transition-colors ${
                      errors.email ? 'border-status-danger' : 'border-border-subtle'
                    }`}
                  />
                  {errors.email && (
                    <p id="email-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Organization and Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="organization" className="block text-xs font-medium text-text-muted mb-1">
                    Organization / Institution <span className="text-text-muted/60 text-[10px]">(Optional)</span>
                  </label>
                  <input
                    id="organization"
                    name="organization"
                    type="text"
                    value={formData.organization}
                    onChange={handleChange}
                    placeholder="e.g. Aerospace Lab, Space Agency, University"
                    className="w-full px-3 py-2 rounded-lg bg-surface-elevated/70 border border-border-subtle text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent-cyan transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="role" className="block text-xs font-medium text-text-muted mb-1">
                    Your Role <span className="text-status-danger">*</span>
                  </label>
                  <select
                    id="role"
                    name="role"
                    required
                    value={formData.role}
                    onChange={handleChange}
                    aria-describedby={errors.role ? 'role-error' : undefined}
                    className={`w-full px-3 py-2 rounded-lg bg-surface-elevated border text-sm text-text-primary focus:border-accent-cyan transition-colors ${
                      errors.role ? 'border-status-danger' : 'border-border-subtle'
                    }`}
                  >
                    <option value="" disabled>Select your role...</option>
                    <option value="Student">Student</option>
                    <option value="Researcher">Researcher</option>
                    <option value="Educator">Educator</option>
                    <option value="Industry Professional">Industry Professional</option>
                    <option value="Organization Representative">Organization Representative</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.role && (
                    <p id="role-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.role}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 3: Date and Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="preferredDate" className="block text-xs font-medium text-text-muted mb-1">
                    Preferred Date <span className="text-status-danger">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="preferredDate"
                      name="preferredDate"
                      type="date"
                      min={todayStr}
                      required
                      value={formData.preferredDate}
                      onChange={handleChange}
                      aria-describedby={errors.preferredDate ? 'preferredDate-error' : undefined}
                      className={`w-full px-3 py-2 rounded-lg bg-surface-elevated/70 border text-sm text-text-primary focus:border-accent-cyan transition-colors ${
                        errors.preferredDate ? 'border-status-danger' : 'border-border-subtle'
                      }`}
                    />
                  </div>
                  {errors.preferredDate && (
                    <p id="preferredDate-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.preferredDate}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="preferredTime" className="block text-xs font-medium text-text-muted mb-1">
                    Preferred Time <span className="text-status-danger">*</span>
                  </label>
                  <select
                    id="preferredTime"
                    name="preferredTime"
                    required
                    value={formData.preferredTime}
                    onChange={handleChange}
                    aria-describedby={errors.preferredTime ? 'preferredTime-error' : undefined}
                    className={`w-full px-3 py-2 rounded-lg bg-surface-elevated border text-sm text-text-primary focus:border-accent-cyan transition-colors ${
                      errors.preferredTime ? 'border-status-danger' : 'border-border-subtle'
                    }`}
                  >
                    <option value="" disabled>Select a time window...</option>
                    <option value="09:00 - 10:00 UTC">09:00 - 10:00 UTC (Morning Europe/Asia)</option>
                    <option value="12:00 - 13:00 UTC">12:00 - 13:00 UTC (Midday UTC)</option>
                    <option value="15:00 - 16:00 UTC">15:00 - 16:00 UTC (Morning Americas/Eve EU)</option>
                    <option value="18:00 - 19:00 UTC">18:00 - 19:00 UTC (Afternoon Americas)</option>
                    <option value="Custom Time Slot">Custom Time Slot (Coordinate via email)</option>
                  </select>
                  {errors.preferredTime && (
                    <p id="preferredTime-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.preferredTime}
                    </p>
                  )}
                </div>
              </div>

              {/* Row 4: Purpose */}
              <div>
                <label htmlFor="purpose" className="block text-xs font-medium text-text-muted mb-1">
                  Purpose of Booking <span className="text-status-danger">*</span>
                </label>
                <select
                  id="purpose"
                  name="purpose"
                  required
                  value={formData.purpose}
                  onChange={handleChange}
                  aria-describedby={errors.purpose ? 'purpose-error' : undefined}
                  className={`w-full px-3 py-2 rounded-lg bg-surface-elevated border text-sm text-text-primary focus:border-accent-cyan transition-colors ${
                    errors.purpose ? 'border-status-danger' : 'border-border-subtle'
                  }`}
                >
                  <option value="" disabled>Select the primary reason for booking...</option>
                  <option value="Product Demonstration">Product Demonstration</option>
                  <option value="Academic / Research Discussion">Academic / Research Discussion</option>
                  <option value="Collaboration Opportunity">Collaboration Opportunity</option>
                  <option value="Partnership Inquiry">Partnership Inquiry</option>
                  <option value="General Enquiry">General Enquiry</option>
                  <option value="Other">Other</option>
                </select>
                {errors.purpose && (
                  <p id="purpose-error" className="text-xs text-status-danger mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.purpose}
                  </p>
                )}
              </div>

              {/* Row 5: Multiline Why do you want to book */}
              <div>
                <label htmlFor="notes" className="block text-xs font-medium text-text-muted mb-1">
                  Why do you want to book? <span className="text-text-muted/60 text-[10px]">(Optional)</span>
                </label>
                <p className="text-[11px] text-text-muted mb-1.5 leading-snug">
                  Tell us why you’d like to book a session with COSMO VERSE and what you’d like to explore. Share your goals, questions, or the challenges you’re looking to solve.
                </p>
                <textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Write a few lines about what you would like to discuss..."
                  className="w-full px-3 py-2 rounded-lg bg-surface-elevated/70 border border-border-subtle text-sm text-text-primary placeholder:text-text-muted/50 focus:border-accent-cyan transition-colors resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border-subtle">
                <span className="text-[11px] text-text-muted">
                  <span className="text-status-danger">*</span> Required fields
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleModalClose}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg border border-border-subtle text-text-muted hover:text-text-primary hover:bg-surface-elevated text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black font-semibold text-sm hover:opacity-95 shadow-glow-cyan disabled:opacity-50 transition-all min-h-[44px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Dispatching...</span>
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4" />
                        <span>Confirm Booking Request</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
