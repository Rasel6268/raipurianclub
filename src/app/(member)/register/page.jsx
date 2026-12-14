// app/(member)/register/page.jsx
"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Crown,
  Gift,
  Star,
  Infinity as InfinityIcon,
  Users,
  Medal,
  User,
  MapPin,
  GraduationCap,
  Briefcase,
  Check,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Camera,
  X,
  Plus,
  Eye,
  EyeOff,
  FileCheck,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import api from "@/config/api";
import toast from "react-hot-toast";
import { divisions, occupations } from "../../../data/data";
import useImageUpload from "@/app/hooks/useImageUpload";
import SafeImage from "@/components/SafeImage";

const MEMBERSHIP_TIERS = [
  {
    id: "patron",
    name: "Patron Member",
    shortName: "Patron",
    badge: "Benefactor",
    icon: Crown,
    fee: "৳10,00,000",
    amount: 1000000,
    period: "One-time contribution",
    minAge: 60,
    educationReq: "Post Graduation",
    locationReq: "Raipurian",
    summary:
      "Highest benefactor standing with Priority 1 service, voting rights, and Honour Board recognition.",
    highlights: [
      "Voting rights & Priority 1 service",
      "50% general & 25% dining discount",
      "Unlimited guests · Family inheritance",
      "No monthly subscription",
    ],
  },
  {
    id: "donor",
    name: "Donor Member",
    shortName: "Donor",
    badge: "Endowment",
    icon: Gift,
    fee: "৳6,00,000",
    amount: 600000,
    period: "One-time contribution",
    minAge: 45,
    educationReq: "Graduate",
    locationReq: "Raipurian",
    summary:
      "Distinguished contributor standing strengthening club endowment and community infrastructure.",
    highlights: [
      "Voting rights & Priority 1 service",
      "45% general & 20% dining discount",
      "Unlimited guests · Family inheritance",
      "No monthly subscription",
    ],
  },
  {
    id: "life",
    name: "Life Member",
    shortName: "Life",
    badge: "Most Selected",
    icon: InfinityIcon,
    fee: "৳4,00,000",
    amount: 400000,
    period: "One-time contribution",
    minAge: 18,
    educationReq: "Graduate",
    locationReq: "Raipurian",
    summary:
      "Permanent club standing with voting rights, Executive Committee eligibility, and inheritance.",
    highlights: [
      "Voting rights & EC eligibility",
      "35% general & 20% dining discount",
      "Up to 6 guests · Priority 2 service",
      "Family inheritance & transferable",
    ],
  },
  {
    id: "founder",
    name: "Founder Member",
    shortName: "Founder",
    badge: "Charter Cohort",
    icon: Star,
    fee: "৳2,00,000",
    amount: 200000,
    period: "One-time contribution",
    minAge: 18,
    educationReq: "Graduate",
    locationReq: "Raipurian",
    summary:
      "Charter standing establishing Raipurian Club with full governance eligibility and Honour Board.",
    highlights: [
      "Voting rights & full EC eligibility",
      "40% general & 20% dining discount",
      "Unlimited guests · Priority 1 service",
      "Family inheritance & transferable",
    ],
  },
  {
    id: "general",
    name: "General / Permanent Member",
    shortName: "General",
    badge: "Standard",
    icon: Users,
    fee: "৳2,00,000",
    amount: 200000,
    period: "One-time contribution",
    minAge: 18,
    educationReq: "HSC",
    locationReq: "Raipurian",
    summary:
      "Permanent club membership with dining privileges, guest access, and family inheritance.",
    highlights: [
      "Priority 3 club & dining access",
      "25% general & 20% dining discount",
      "Up to 4 guests per visit",
      "Family inheritance & transferable",
    ],
  },
  {
    id: "associate",
    name: "Associate / Use Member",
    shortName: "Associate",
    badge: "Entry Access",
    icon: Users,
    fee: "৳50,000",
    amount: 50000,
    period: "One-time contribution",
    minAge: 18,
    educationReq: "HSC",
    locationReq: "Open to all regions",
    summary:
      "Accessible clubhouse fellowship and event participation open to associates across regions.",
    highlights: [
      "Clubhouse & community events access",
      "Up to 4 guests per visit",
      "Open to all regions & professions",
      "Upgradeable to higher tiers later",
    ],
  },
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const RAIPUR_CONNECTIONS = [
  "Born in Raipur, Lakshmipur",
  "Ancestral Home in Raipur",
  "Resident / Raised in Raipur",
  "Working / Business in Raipur",
  "Well-wisher / Associate Member",
];

const PRESENT_COUNTRIES = [
  "Bangladesh",
  "Saudi Arabia",
  "United Arab Emirates",
  "United States",
  "Canada",
  "United Kingdom",
  "Australia",
  "Malaysia",
  "Singapore",
  "Other",
];

const STEPS = [
  { num: 1, label: "Membership", title: "Select Membership Category" },
  { num: 2, label: "Personal", title: "Personal & Identity Details" },
  { num: 3, label: "Address", title: "Address & Emergency Contact" },
  { num: 4, label: "Background", title: "Education & Occupation" },
  { num: 5, label: "Review", title: "Review & Submit Application" },
];

const NO_OCCUPATION_DETAILS = ["unemployed", "retired", "student"];

function getAgeFromDob(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age;
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

function FieldLabel({ htmlFor, required, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
    >
      {children}
      {required && (
        <span className="text-red-600 dark:text-red-400 ml-0.5">*</span>
      )}
    </label>
  );
}

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { imageHandler, loading: uploadingPhoto } = useImageUpload();

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [sameAsPermanent, setSameAsPermanent] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    membershipType: "life",
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    profileImage: "",
    dateOfBirth: "",
    gender: "",
    bloodGroup: "",
    nidNumber: "",
    fatherName: "",
    motherName: "",
    raipurConnection: "",
    referenceMember: "",
    bio: "",
    emergencyContact: {
      name: "",
      phone: "",
      relation: "",
    },
    permanentAddress: {
      villageOrArea: "",
      upazila: "",
      district: "",
      division: "",
      postalCode: "",
      country: "Bangladesh",
    },
    presentAddress: {
      villageOrArea: "",
      upazila: "",
      district: "",
      division: "",
      postalCode: "",
      country: "Bangladesh",
    },
    educationalQualification: [
      {
        degree: "",
        institution: "",
        yearOfPassing: "",
        currentlyStudying: false,
      },
    ],
    occupation: "",
    occupationDetails: {
      companyName: "",
      position: "",
      yearsOfExperience: "",
    },
  });

  // Pre-select membership tier if passed via URL (?tier=life, ?tier=general, etc.)
  useEffect(() => {
    const tierParam = searchParams?.get("tier")?.toLowerCase();
    if (tierParam && MEMBERSHIP_TIERS.some((t) => t.id === tierParam)) {
      setFormData((prev) => ({ ...prev, membershipType: tierParam }));
    }
  }, [searchParams]);

  const selectedTier =
    MEMBERSHIP_TIERS.find((t) => t.id === formData.membershipType) ||
    MEMBERSHIP_TIERS[2];

  const applicantAge = getAgeFromDob(formData.dateOfBirth);
  const showAgeAdvisory =
    applicantAge !== null &&
    selectedTier.minAge &&
    applicantAge < selectedTier.minAge;

  const clearFieldError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleTierSelect = (tierId) => {
    setFormData((prev) => ({ ...prev, membershipType: tierId }));
    clearFieldError("membershipType");
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please select an image smaller than 5 MB.");
      return;
    }
    const uploaded = await imageHandler(e);
    if (uploaded && uploaded.length > 0 && uploaded[0]?.url) {
      setFormData((prev) => ({ ...prev, profileImage: uploaded[0].url }));
      toast.success("Photograph uploaded.");
    } else {
      toast.error("Could not upload photograph. You can add it later in Profile.");
    }
  };

  const handleAddressChange = (type, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value,
      },
    }));
    if (type === "permanentAddress") {
      const cap = field.charAt(0).toUpperCase() + field.slice(1);
      clearFieldError(`permanent${cap}`);
    }
  };

  const handleEmergencyChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact,
        [field]: value,
      },
    }));
  };

  const handleEducationChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      educationalQualification: prev.educationalQualification.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      ),
    }));
    clearFieldError(`${field}_${index}`);
  };

  const addEducation = () => {
    setFormData((prev) => ({
      ...prev,
      educationalQualification: [
        ...prev.educationalQualification,
        {
          degree: "",
          institution: "",
          yearOfPassing: "",
          currentlyStudying: false,
        },
      ],
    }));
  };

  const removeEducation = (index) => {
    if (formData.educationalQualification.length > 1) {
      setFormData((prev) => ({
        ...prev,
        educationalQualification: prev.educationalQualification.filter(
          (_, i) => i !== index
        ),
      }));
    }
  };

  const handleOccupationChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      occupationDetails: {
        ...prev.occupationDetails,
        [field]: value,
      },
    }));
  };

  const getStepErrors = (stepNum) => {
    const newErrors = {};

    if (stepNum === 1) {
      if (!formData.membershipType) {
        newErrors.membershipType = "Please select a membership category";
      }
    }

    if (stepNum === 2) {
      if (!formData.name.trim() || formData.name.trim().length < 2) {
        newErrors.name = "Full name is required (at least 2 characters)";
      }
      if (!formData.email.trim()) {
        newErrors.email = "Email address is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
        newErrors.email = "Please enter a valid email address";
      }
      if (!formData.phone.trim()) {
        newErrors.phone = "Mobile phone number is required";
      }
      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
      if (!formData.dateOfBirth) {
        newErrors.dateOfBirth = "Date of birth is required";
      }
      if (!formData.nidNumber.trim()) {
        newErrors.nidNumber =
          "National ID or valid passport number is required";
      }
    }

    if (stepNum === 3) {
      if (!formData.permanentAddress.villageOrArea.trim()) {
        newErrors.permanentVillageOrArea = "Village, house, or area is required";
      }
      if (!formData.permanentAddress.division) {
        newErrors.permanentDivision = "Division is required";
      }
      if (!formData.permanentAddress.district.trim()) {
        newErrors.permanentDistrict = "District is required";
      }
      if (!formData.permanentAddress.upazila.trim()) {
        newErrors.permanentUpazila = "Upazila / Thana is required";
      }
      if (!formData.permanentAddress.postalCode.trim()) {
        newErrors.permanentPostalCode = "Postal code is required";
      }
    }

    if (stepNum === 4) {
      for (let i = 0; i < formData.educationalQualification.length; i++) {
        if (!formData.educationalQualification[i].degree.trim()) {
          newErrors[`degree_${i}`] = "Degree or certificate is required";
        }
        if (!formData.educationalQualification[i].institution.trim()) {
          newErrors[`institution_${i}`] = "Institution name is required";
        }
      }
      if (!formData.occupation) {
        newErrors.occupation = "Occupation is required";
      }
    }

    if (stepNum === 5) {
      if (!agreedToTerms) {
        newErrors.agreedToTerms =
          "You must agree to the Membership Terms & Conditions to submit";
      }
    }

    return newErrors;
  };

  const validateStep = (stepNum = step) => {
    const newErrors = getStepErrors(stepNum);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const findFirstInvalidStep = () => {
    for (let s = 1; s <= 5; s++) {
      const stepErrors = getStepErrors(s);
      if (Object.keys(stepErrors).length > 0) {
        return { step: s, errors: stepErrors };
      }
    }
    return null;
  };

  const scrollToFormTop = () => {
    const el = document.getElementById("register-workspace");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
      scrollToFormTop();
    }
  };

  const prevStep = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
    scrollToFormTop();
  };

  const jumpToStep = (targetStep) => {
    if (targetStep < step) {
      setErrors({});
      setStep(targetStep);
      scrollToFormTop();
    }
  };

  const handleSubmit = async () => {
    const invalid = findFirstInvalidStep();
    if (invalid) {
      setErrors(invalid.errors);
      setStep(invalid.step);
      scrollToFormTop();
      toast.error("Please complete all required application fields.");
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword, ...rest } = formData;

      const submitData = {
        ...rest,
        email: formData.email.trim().toLowerCase(),
        membershipType: selectedTier.id,
        membership: {
          type: selectedTier.id,
          name: selectedTier.name,
          amount: selectedTier.amount,
          currency: "BDT",
          status: "pending",
          isLifetime: selectedTier.id !== "associate",
        },
        presentAddress: sameAsPermanent
          ? { ...formData.permanentAddress, sameAsPermanent: true }
          : { ...formData.presentAddress, sameAsPermanent: false },
        educationalQualification: formData.educationalQualification.map(
          (edu) => ({
            ...edu,
            degree: edu.degree.trim(),
            institution: edu.institution.trim(),
            yearOfPassing: edu.yearOfPassing
              ? parseInt(edu.yearOfPassing, 10)
              : null,
          })
        ),
        occupationDetails: {
          companyName: formData.occupationDetails.companyName.trim(),
          position: formData.occupationDetails.position.trim(),
          yearsOfExperience: formData.occupationDetails.yearsOfExperience
            ? Number(formData.occupationDetails.yearsOfExperience)
            : undefined,
        },
      };

      await api.post("/auth/register", submitData);

      toast.success(
        `Application submitted for ${selectedTier.name}. Please sign in to track your status.`
      );
      router.push("/login");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(
        error.response?.data?.message ||
          "Registration failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700 dark:focus:border-emerald-500 transition-colors min-h-[42px]";
  const selectCls = `${inputCls} appearance-none pr-9 cursor-pointer`;

  const SelectedTierIcon = selectedTier.icon;
  const occupationLabel =
    occupations.find((o) => o.value === formData.occupation)?.label ||
    formData.occupation ||
    "—";
  const divisionLabel = (val) =>
    divisions.find((d) => d.value === val)?.name || val || "—";

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Dark-to-Light Photographic Hero */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1800&auto=format&fit=crop"
            alt="Raipurian Club members gathering and fellowship"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/92 via-slate-950/68 to-slate-950/38 sm:via-slate-950/55 sm:to-slate-950/18" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Membership Application
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Join The Raipur Club Limited
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              Choose the membership category that fits your standing and submit
              your official member application for committee verification.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: "6 Tiers", label: "Application Classes" },
              { value: "৳50k – ৳10L", label: "Contribution Range" },
              { value: "5–7 Days", label: "Committee Review" },
              { value: "Digital ID", label: "Issued on Approval" },
            ].map((meta, idx) => (
              <div
                key={meta.label}
                className={idx === 0 ? "sm:pr-6" : "sm:px-6"}
              >
                <div className="text-lg sm:text-xl font-semibold text-white tracking-tight tabular-nums drop-shadow-xs">
                  {meta.value}
                </div>
                <div className="text-xs text-slate-200/90 mt-1">
                  {meta.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Application Workspace */}
      <div
        id="register-workspace"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns — Guided 5-Step Form */}
          <div className="lg:col-span-8">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
              {/* Architectural Stepper */}
              <div className="bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800 px-5 sm:px-7 py-5">
                <ol className="grid grid-cols-5 gap-2">
                  {STEPS.map((item) => {
                    const isCompleted = step > item.num;
                    const isCurrent = step === item.num;
                    return (
                      <li key={item.num}>
                        <button
                          type="button"
                          onClick={() => jumpToStep(item.num)}
                          disabled={!isCompleted}
                          className={`w-full flex flex-col items-center sm:items-start text-center sm:text-left group ${
                            isCompleted ? "cursor-pointer" : "cursor-default"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums transition-colors ${
                                isCompleted
                                  ? "bg-emerald-700 text-white"
                                  : isCurrent
                                    ? "bg-slate-900 dark:bg-emerald-600 text-white"
                                    : "bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                item.num
                              )}
                            </span>
                            <span
                              className={`hidden sm:inline text-xs font-medium ${
                                isCurrent
                                  ? "text-slate-900 dark:text-white"
                                  : isCompleted
                                    ? "text-emerald-700 dark:text-emerald-400 group-hover:underline"
                                    : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                {/* Thin Solid Progress Track */}
                <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full mt-4 overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 dark:bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }}
                  />
                </div>

                <p className="sm:hidden text-xs font-medium text-slate-600 dark:text-slate-300 mt-3 text-center">
                  Step {step} of {STEPS.length} — {STEPS[step - 1].label}
                </p>
              </div>

              {/* Step Body */}
              <div className="p-5 sm:p-8">
                <div className="mb-6 pb-5 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Step 0{step} of 0{STEPS.length}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mt-1">
                    {STEPS[step - 1].title}
                  </h2>
                </div>

                {/* STEP 1: MEMBERSHIP CATEGORY SELECTION */}
                {step === 1 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Select the membership class you are applying for. You can
                      review the full privileges and criteria on our{" "}
                      <Link
                        href="/membership"
                        className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                      >
                        Membership Plans
                      </Link>{" "}
                      page.
                    </p>

                    <div
                      role="radiogroup"
                      aria-label="Membership category"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      {MEMBERSHIP_TIERS.map((tier) => {
                        const Icon = tier.icon;
                        const isSelected = formData.membershipType === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            data-tier-id={tier.id}
                            onClick={() => handleTierSelect(tier.id)}
                            className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col ${
                              isSelected
                                ? "border-emerald-700 dark:border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/25 ring-1 ring-emerald-700/20"
                                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${
                                    isSelected
                                      ? "bg-emerald-700 border-emerald-700 text-white"
                                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400"
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div>
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                                    {tier.badge}
                                  </span>
                                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                                    {tier.name}
                                  </h3>
                                </div>
                              </div>

                              <span
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                                  isSelected
                                    ? "bg-emerald-700 border-emerald-700 text-white"
                                    : "border-slate-300 dark:border-slate-600"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3" />}
                              </span>
                            </div>

                            <div className="flex items-baseline justify-between gap-2 pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
                              <span className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                                {tier.fee}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {tier.period}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                              {tier.summary}
                            </p>

                            <div className="mt-auto pt-2 flex flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                Age {tier.minAge}+
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                {tier.educationReq}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                                {tier.locationReq}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <FieldError message={errors.membershipType} />

                    {/* Honorary Member Note */}
                    <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <Medal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            Honorary Membership (No Fee)
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Conferred exclusively by Executive Committee
                            appointment rather than self-registration.
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/interest"
                        className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
                      >
                        Inquire at Desk →
                      </Link>
                    </div>
                  </div>
                )}

                {/* STEP 2: PERSONAL & IDENTITY DETAILS */}
                {step === 2 && (
                  <div className="space-y-6">
                    {/* Optional Photograph Upload */}
                    <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                          {formData.profileImage ? (
                            <img
                              src={formData.profileImage}
                              alt="Applicant preview"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-7 h-7 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            Applicant Photograph{" "}
                            <span className="text-xs font-normal text-slate-400">
                              (Optional)
                            </span>
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Used on your Digital Member ID card. Clear headshot,
                            JPG or PNG up to 5 MB.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                          {uploadingPhoto ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Camera className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingPhoto
                              ? "Uploading..."
                              : formData.profileImage
                                ? "Change"
                                : "Upload Photo"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            disabled={uploadingPhoto}
                            className="sr-only"
                          />
                        </label>
                        {formData.profileImage && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                profileImage: "",
                              }))
                            }
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 border border-slate-200 dark:border-slate-700 cursor-pointer"
                            aria-label="Remove uploaded photo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Account & Contact */}
                    <div className="space-y-4">
                      <div>
                        <FieldLabel htmlFor="reg-name" required>
                          Full Name (as per NID / Passport)
                        </FieldLabel>
                        <input
                          id="reg-name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="e.g., Md. Mahmudul Hasan"
                          className={inputCls}
                        />
                        <FieldError message={errors.name} />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="reg-email" required>
                            Email Address
                          </FieldLabel>
                          <input
                            id="reg-email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="name@example.com"
                            className={inputCls}
                          />
                          <FieldError message={errors.email} />
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-phone" required>
                            Mobile Number
                          </FieldLabel>
                          <input
                            id="reg-phone"
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+880 1XXX-XXXXXX"
                            className={inputCls}
                          />
                          <FieldError message={errors.phone} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="reg-password" required>
                            Account Password
                          </FieldLabel>
                          <div className="relative">
                            <input
                              id="reg-password"
                              type={showPassword ? "text" : "password"}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Minimum 6 characters"
                              className={`${inputCls} pr-10`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((p) => !p)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          <FieldError message={errors.password} />
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-confirm-password" required>
                            Confirm Password
                          </FieldLabel>
                          <div className="relative">
                            <input
                              id="reg-confirm-password"
                              type={showConfirmPassword ? "text" : "password"}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Re-enter password"
                              className={`${inputCls} pr-10`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword((p) => !p)}
                              aria-label={
                                showConfirmPassword
                                  ? "Hide confirm password"
                                  : "Show confirm password"
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          <FieldError message={errors.confirmPassword} />
                        </div>
                      </div>
                    </div>

                    {/* Official Identity & Family Record */}
                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                        Identity &amp; Verification Record (Article 5.2)
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="reg-dob" required>
                            Date of Birth
                          </FieldLabel>
                          <input
                            id="reg-dob"
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            className={inputCls}
                          />
                          <FieldError message={errors.dateOfBirth} />
                          {showAgeAdvisory && (
                            <p className="mt-1.5 text-xs text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>
                                {selectedTier.name} typically requires age{" "}
                                {selectedTier.minAge}+ (calculated age:{" "}
                                {applicantAge}). The committee may suggest an
                                alternate tier.
                              </span>
                            </p>
                          )}
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-nid" required>
                            National ID (NID) / Passport Number
                          </FieldLabel>
                          <input
                            id="reg-nid"
                            type="text"
                            name="nidNumber"
                            value={formData.nidNumber}
                            onChange={handleChange}
                            placeholder="10 or 17-digit NID / Passport No."
                            className={inputCls}
                          />
                          <FieldError message={errors.nidNumber} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <FieldLabel htmlFor="reg-gender">Gender</FieldLabel>
                          <div className="relative">
                            <select
                              id="reg-gender"
                              name="gender"
                              value={formData.gender}
                              onChange={handleChange}
                              className={selectCls}
                            >
                              <option value="">Select</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-blood">
                            Blood Group
                          </FieldLabel>
                          <div className="relative">
                            <select
                              id="reg-blood"
                              name="bloodGroup"
                              value={formData.bloodGroup}
                              onChange={handleChange}
                              className={selectCls}
                            >
                              <option value="">Select</option>
                              {BLOOD_GROUPS.map((bg) => (
                                <option key={bg} value={bg}>
                                  {bg}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-raipur">
                            Connection to Raipur
                          </FieldLabel>
                          <div className="relative">
                            <select
                              id="reg-raipur"
                              name="raipurConnection"
                              value={formData.raipurConnection}
                              onChange={handleChange}
                              className={selectCls}
                            >
                              <option value="">Select</option>
                              {RAIPUR_CONNECTIONS.map((conn) => (
                                <option key={conn} value={conn}>
                                  {conn}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="reg-father">
                            Father&apos;s Name
                          </FieldLabel>
                          <input
                            id="reg-father"
                            type="text"
                            name="fatherName"
                            value={formData.fatherName}
                            onChange={handleChange}
                            placeholder="Father's full name"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <FieldLabel htmlFor="reg-mother">
                            Mother&apos;s Name
                          </FieldLabel>
                          <input
                            id="reg-mother"
                            type="text"
                            name="motherName"
                            value={formData.motherName}
                            onChange={handleChange}
                            placeholder="Mother's full name"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: ADDRESS & EMERGENCY CONTACT */}
                {step === 3 && (
                  <div className="space-y-6">
                    {/* Permanent Address */}
                    <div className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          Permanent Address
                        </h3>
                      </div>

                      <div>
                        <FieldLabel htmlFor="perm-village" required>
                          Village / Area / House / Road
                        </FieldLabel>
                        <input
                          id="perm-village"
                          type="text"
                          placeholder="e.g., Char Ababil, Ward 4"
                          value={formData.permanentAddress.villageOrArea}
                          onChange={(e) =>
                            handleAddressChange(
                              "permanentAddress",
                              "villageOrArea",
                              e.target.value
                            )
                          }
                          className={inputCls}
                        />
                        <FieldError message={errors.permanentVillageOrArea} />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <FieldLabel htmlFor="perm-division" required>
                            Division
                          </FieldLabel>
                          <div className="relative">
                            <select
                              id="perm-division"
                              value={formData.permanentAddress.division}
                              onChange={(e) =>
                                handleAddressChange(
                                  "permanentAddress",
                                  "division",
                                  e.target.value
                                )
                              }
                              className={selectCls}
                            >
                              <option value="">Select Division</option>
                              {divisions.map((division) => (
                                <option
                                  key={division.id}
                                  value={division.value}
                                >
                                  {division.name}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                          </div>
                          <FieldError message={errors.permanentDivision} />
                        </div>

                        <div>
                          <FieldLabel htmlFor="perm-district" required>
                            District
                          </FieldLabel>
                          <input
                            id="perm-district"
                            type="text"
                            placeholder="e.g., Lakshmipur"
                            value={formData.permanentAddress.district}
                            onChange={(e) =>
                              handleAddressChange(
                                "permanentAddress",
                                "district",
                                e.target.value
                              )
                            }
                            className={inputCls}
                          />
                          <FieldError message={errors.permanentDistrict} />
                        </div>

                        <div>
                          <FieldLabel htmlFor="perm-upazila" required>
                            Upazila / Thana
                          </FieldLabel>
                          <input
                            id="perm-upazila"
                            type="text"
                            placeholder="e.g., Raipur"
                            value={formData.permanentAddress.upazila}
                            onChange={(e) =>
                              handleAddressChange(
                                "permanentAddress",
                                "upazila",
                                e.target.value
                              )
                            }
                            className={inputCls}
                          />
                          <FieldError message={errors.permanentUpazila} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel htmlFor="perm-postal" required>
                            Postal Code
                          </FieldLabel>
                          <input
                            id="perm-postal"
                            type="text"
                            placeholder="e.g., 3710"
                            value={formData.permanentAddress.postalCode}
                            onChange={(e) =>
                              handleAddressChange(
                                "permanentAddress",
                                "postalCode",
                                e.target.value
                              )
                            }
                            className={inputCls}
                          />
                          <FieldError message={errors.permanentPostalCode} />
                        </div>

                        <div>
                          <FieldLabel htmlFor="perm-country">
                            Country
                          </FieldLabel>
                          <div className="relative">
                            <select
                              id="perm-country"
                              value={formData.permanentAddress.country}
                              onChange={(e) =>
                                handleAddressChange(
                                  "permanentAddress",
                                  "country",
                                  e.target.value
                                )
                              }
                              className={selectCls}
                            >
                              <option value="Bangladesh">Bangladesh</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Same as Permanent Toggle */}
                    <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsPermanent}
                        onChange={(e) => setSameAsPermanent(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-200">
                        Present / current address is the same as permanent
                        address
                      </span>
                    </label>

                    {/* Present Address */}
                    {!sameAsPermanent && (
                      <div className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-4">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          Present / Current Address
                        </h3>

                        <div>
                          <FieldLabel htmlFor="pres-village">
                            House / Road / Area / Street
                          </FieldLabel>
                          <input
                            id="pres-village"
                            type="text"
                            placeholder="House, Road, Sector, or Apartment"
                            value={formData.presentAddress.villageOrArea}
                            onChange={(e) =>
                              handleAddressChange(
                                "presentAddress",
                                "villageOrArea",
                                e.target.value
                              )
                            }
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <FieldLabel htmlFor="pres-division">
                              Division / State
                            </FieldLabel>
                            <div className="relative">
                              <select
                                id="pres-division"
                                value={formData.presentAddress.division}
                                onChange={(e) =>
                                  handleAddressChange(
                                    "presentAddress",
                                    "division",
                                    e.target.value
                                  )
                                }
                                className={selectCls}
                              >
                                <option value="">Select Division</option>
                                {divisions.map((division) => (
                                  <option
                                    key={division.id}
                                    value={division.value}
                                  >
                                    {division.name}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                          </div>

                          <div>
                            <FieldLabel htmlFor="pres-district">
                              District / City
                            </FieldLabel>
                            <input
                              id="pres-district"
                              type="text"
                              placeholder="e.g., Dhaka"
                              value={formData.presentAddress.district}
                              onChange={(e) =>
                                handleAddressChange(
                                  "presentAddress",
                                  "district",
                                  e.target.value
                                )
                              }
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <FieldLabel htmlFor="pres-upazila">
                              Upazila / Area
                            </FieldLabel>
                            <input
                              id="pres-upazila"
                              type="text"
                              placeholder="e.g., Tejgaon"
                              value={formData.presentAddress.upazila}
                              onChange={(e) =>
                                handleAddressChange(
                                  "presentAddress",
                                  "upazila",
                                  e.target.value
                                )
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <FieldLabel htmlFor="pres-postal">
                              Postal / ZIP Code
                            </FieldLabel>
                            <input
                              id="pres-postal"
                              type="text"
                              placeholder="e.g., 1215"
                              value={formData.presentAddress.postalCode}
                              onChange={(e) =>
                                handleAddressChange(
                                  "presentAddress",
                                  "postalCode",
                                  e.target.value
                                )
                              }
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <FieldLabel htmlFor="pres-country">
                              Country
                            </FieldLabel>
                            <div className="relative">
                              <select
                                id="pres-country"
                                value={formData.presentAddress.country}
                                onChange={(e) =>
                                  handleAddressChange(
                                    "presentAddress",
                                    "country",
                                    e.target.value
                                  )
                                }
                                className={selectCls}
                              >
                                {PRESENT_COUNTRIES.map((country) => (
                                  <option key={country} value={country}>
                                    {country}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Emergency Contact (Optional) */}
                    <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          Emergency Contact (Optional)
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          A trusted family member or next of kin for club safety
                          records.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <FieldLabel htmlFor="ec-name">
                            Contact Name
                          </FieldLabel>
                          <input
                            id="ec-name"
                            type="text"
                            placeholder="Full name"
                            value={formData.emergencyContact.name}
                            onChange={(e) =>
                              handleEmergencyChange("name", e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor="ec-phone">
                            Contact Phone
                          </FieldLabel>
                          <input
                            id="ec-phone"
                            type="tel"
                            placeholder="01XXXXXXXXX"
                            value={formData.emergencyContact.phone}
                            onChange={(e) =>
                              handleEmergencyChange("phone", e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <FieldLabel htmlFor="ec-relation">
                            Relationship
                          </FieldLabel>
                          <input
                            id="ec-relation"
                            type="text"
                            placeholder="e.g., Spouse, Brother"
                            value={formData.emergencyContact.relation}
                            onChange={(e) =>
                              handleEmergencyChange("relation", e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: EDUCATION & OCCUPATION */}
                {step === 4 && (
                  <div className="space-y-7">
                    {/* Educational Qualifications */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Educational Qualifications
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Tier requirement: {selectedTier.educationReq}
                        </span>
                      </div>

                      {formData.educationalQualification.map((edu, index) => (
                        <div
                          key={index}
                          className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-4 relative"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              Qualification #{index + 1}
                            </span>
                            {index > 0 && (
                              <button
                                type="button"
                                onClick={() => removeEducation(index)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                                aria-label={`Remove qualification ${index + 1}`}
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <FieldLabel htmlFor={`edu-degree-${index}`} required>
                                Degree / Certificate
                              </FieldLabel>
                              <input
                                id={`edu-degree-${index}`}
                                type="text"
                                placeholder="e.g., B.Sc. in CSE, MBA, HSC"
                                value={edu.degree}
                                onChange={(e) =>
                                  handleEducationChange(
                                    index,
                                    "degree",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                              <FieldError message={errors[`degree_${index}`]} />
                            </div>

                            <div>
                              <FieldLabel htmlFor={`edu-inst-${index}`} required>
                                Institution Name
                              </FieldLabel>
                              <input
                                id={`edu-inst-${index}`}
                                type="text"
                                placeholder="University, College, or Board"
                                value={edu.institution}
                                onChange={(e) =>
                                  handleEducationChange(
                                    index,
                                    "institution",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                              <FieldError
                                message={errors[`institution_${index}`]}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                            <div>
                              <FieldLabel htmlFor={`edu-year-${index}`}>
                                Year of Passing
                              </FieldLabel>
                              <input
                                id={`edu-year-${index}`}
                                type="number"
                                min="1950"
                                max="2035"
                                placeholder="e.g., 2016"
                                value={edu.yearOfPassing}
                                onChange={(e) =>
                                  handleEducationChange(
                                    index,
                                    "yearOfPassing",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                            </div>

                            <label className="flex items-center gap-2.5 sm:mt-5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={edu.currentlyStudying}
                                onChange={(e) =>
                                  handleEducationChange(
                                    index,
                                    "currentlyStudying",
                                    e.target.checked
                                  )
                                }
                                className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                              />
                              <span className="text-sm text-slate-700 dark:text-slate-300">
                                Currently studying here
                              </span>
                            </label>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={addEducation}
                        className="w-full py-2.5 px-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Another Qualification</span>
                      </button>
                    </div>

                    {/* Profession & Occupation */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          Occupation &amp; Professional Standing
                        </h3>
                      </div>

                      <div>
                        <FieldLabel htmlFor="reg-occupation" required>
                          Occupation Type
                        </FieldLabel>
                        <div className="relative">
                          <select
                            id="reg-occupation"
                            name="occupation"
                            value={formData.occupation}
                            onChange={handleChange}
                            className={selectCls}
                          >
                            <option value="">Select Occupation</option>
                            {occupations.map((occ) => (
                              <option key={occ.value} value={occ.value}>
                                {occ.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                        <FieldError message={errors.occupation} />
                      </div>

                      {formData.occupation &&
                        !NO_OCCUPATION_DETAILS.includes(formData.occupation) && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                            <div>
                              <FieldLabel htmlFor="occ-company">
                                Organization / Business
                              </FieldLabel>
                              <input
                                id="occ-company"
                                type="text"
                                placeholder="Company or department"
                                value={formData.occupationDetails.companyName}
                                onChange={(e) =>
                                  handleOccupationChange(
                                    "companyName",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <FieldLabel htmlFor="occ-position">
                                Designation / Role
                              </FieldLabel>
                              <input
                                id="occ-position"
                                type="text"
                                placeholder="e.g., Senior Manager"
                                value={formData.occupationDetails.position}
                                onChange={(e) =>
                                  handleOccupationChange(
                                    "position",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <FieldLabel htmlFor="occ-years">
                                Years of Experience
                              </FieldLabel>
                              <input
                                id="occ-years"
                                type="number"
                                min="0"
                                max="70"
                                placeholder="e.g., 8"
                                value={
                                  formData.occupationDetails.yearsOfExperience
                                }
                                onChange={(e) =>
                                  handleOccupationChange(
                                    "yearsOfExperience",
                                    e.target.value
                                  )
                                }
                                className={inputCls}
                              />
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Bio & Reference Member */}
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <div>
                        <FieldLabel htmlFor="reg-ref">
                          Proposer / Reference Member (Optional)
                        </FieldLabel>
                        <input
                          id="reg-ref"
                          type="text"
                          name="referenceMember"
                          value={formData.referenceMember}
                          onChange={handleChange}
                          placeholder="Name or Member ID of an existing Raipurian Club member"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="reg-bio"
                            className="text-xs font-medium text-slate-700 dark:text-slate-300"
                          >
                            Brief Introduction / Bio (Optional)
                          </label>
                          <span className="text-[11px] text-slate-400 tabular-nums">
                            {formData.bio.length}/500
                          </span>
                        </div>
                        <textarea
                          id="reg-bio"
                          name="bio"
                          rows={3}
                          maxLength={500}
                          value={formData.bio}
                          onChange={handleChange}
                          placeholder="Share a brief note about your background, community interests, or goals with Raipurian Club."
                          className={`${inputCls} resize-none`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: REVIEW & SUBMIT */}
                {step === 5 && (
                  <div className="space-y-5">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Please verify your application details below before
                      submitting to the Membership Committee.
                    </p>

                    {/* Review Block: Membership */}
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          Selected Membership Category
                        </h3>
                        <button
                          type="button"
                          onClick={() => jumpToStep(1)}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                            <SelectedTierIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {selectedTier.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {selectedTier.period} · Pending committee review
                            </p>
                          </div>
                        </div>
                        <span className="text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                          {selectedTier.fee}
                        </span>
                      </div>
                    </div>

                    {/* Review Block: Personal */}
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          Personal &amp; Identity
                        </h3>
                        <button
                          type="button"
                          onClick={() => jumpToStep(2)}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                        <div>
                          <dt className="text-xs text-slate-500 dark:text-slate-400">
                            Full Name
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-white">
                            {formData.name || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500 dark:text-slate-400">
                            Email &amp; Phone
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-white">
                            {formData.email || "—"} · {formData.phone || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500 dark:text-slate-400">
                            Date of Birth &amp; NID / Passport
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-white tabular-nums">
                            {formData.dateOfBirth || "—"} ·{" "}
                            {formData.nidNumber || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-500 dark:text-slate-400">
                            Blood Group &amp; Raipur Connection
                          </dt>
                          <dd className="font-medium text-slate-900 dark:text-white">
                            {formData.bloodGroup || "Not specified"}
                            {formData.raipurConnection
                              ? ` · ${formData.raipurConnection}`
                              : ""}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Review Block: Address */}
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          Address Details
                        </h3>
                        <button
                          type="button"
                          onClick={() => jumpToStep(3)}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">
                          Permanent:
                        </span>
                        {[
                          formData.permanentAddress.villageOrArea,
                          formData.permanentAddress.upazila,
                          formData.permanentAddress.district,
                          divisionLabel(formData.permanentAddress.division),
                          formData.permanentAddress.postalCode,
                          formData.permanentAddress.country,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                      <p className="text-sm text-slate-800 dark:text-slate-200 mt-1.5">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">
                          Present:
                        </span>
                        {sameAsPermanent
                          ? "Same as permanent address"
                          : [
                              formData.presentAddress.villageOrArea,
                              formData.presentAddress.upazila,
                              formData.presentAddress.district,
                              formData.presentAddress.country,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Not specified"}
                      </p>
                    </div>

                    {/* Review Block: Education & Occupation */}
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                          Education &amp; Profession
                        </h3>
                        <button
                          type="button"
                          onClick={() => jumpToStep(4)}
                          className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
                        <p>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">
                            Education:
                          </span>
                          {formData.educationalQualification
                            .map((e) =>
                              [
                                e.degree,
                                e.institution,
                                e.yearOfPassing ? `(${e.yearOfPassing})` : "",
                              ]
                                .filter(Boolean)
                                .join(" — ")
                            )
                            .join("; ")}
                        </p>
                        <p>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">
                            Occupation:
                          </span>
                          {occupationLabel}
                          {formData.occupationDetails.position
                            ? ` · ${formData.occupationDetails.position}`
                            : ""}
                          {formData.occupationDetails.companyName
                            ? ` at ${formData.occupationDetails.companyName}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {/* Terms Declaration */}
                    <div className="pt-2">
                      <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => {
                            setAgreedToTerms(e.target.checked);
                            clearFieldError("agreedToTerms");
                          }}
                          className="w-4 h-4 mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
                        />
                        <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          I declare that the information submitted in this
                          application is accurate and complete, and I agree to
                          abide by{" "}
                          <Link
                            href="/terms"
                            target="_blank"
                            className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                          >
                            The Raipur Club Limited Membership Terms &amp;
                            Conditions
                          </Link>
                          .
                        </span>
                      </label>
                      <FieldError message={errors.agreedToTerms} />
                    </div>
                  </div>
                )}

                {/* Navigation Action Footer */}
                <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                    >
                      Already registered? Sign in
                    </Link>
                  )}

                  {step < STEPS.length ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors ml-auto cursor-pointer"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors ml-auto disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <FileCheck className="w-4 h-4" />
                          <span>Submit Application</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Columns — Live Application Summary Rail */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            {/* Selected Membership Tier Summary */}
            <div
              data-testid="selected-tier-summary"
              className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 p-6 text-white"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                  Selected Tier
                </span>
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => jumpToStep(1)}
                    className="text-xs font-medium text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    Change
                  </button>
                )}
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                  <SelectedTierIcon className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight leading-snug">
                    {selectedTier.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {selectedTier.badge} · {selectedTier.period}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-5 pb-5 border-y border-white/10 flex items-baseline justify-between gap-2">
                <span className="text-xs text-slate-300">
                  Contribution Fee
                </span>
                <span className="text-2xl font-semibold tracking-tight tabular-nums text-white">
                  {selectedTier.fee}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
                {selectedTier.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Min. Age</span>
                  <span className="text-white font-medium">
                    {selectedTier.minAge}+ years
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Education</span>
                  <span className="text-white font-medium">
                    {selectedTier.educationReq}
                  </span>
                </div>
              </div>
            </div>

            {/* Review Process Overview */}
            <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-6">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
                  Approval Process
                </h3>
              </div>
              <ol className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
                    01
                  </span>
                  <span>
                    <strong className="font-medium text-slate-900 dark:text-white">
                      Online Submission
                    </strong>{" "}
                    — Receive your Member ID immediately upon registration.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
                    02
                  </span>
                  <span>
                    <strong className="font-medium text-slate-900 dark:text-white">
                      Committee Verification
                    </strong>{" "}
                    — Membership Committee reviews credentials within 5–7
                    business days.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 tabular-nums">
                    03
                  </span>
                  <span>
                    <strong className="font-medium text-slate-900 dark:text-white">
                      Approval &amp; Activation
                    </strong>{" "}
                    — Complete contribution payment to activate Digital ID &amp;
                    privileges.
                  </span>
                </li>
              </ol>

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                <Link
                  href="/membership"
                  className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline"
                >
                  Compare All Tiers
                </Link>
                <Link
                  href="/terms"
                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Policy &amp; Terms
                </Link>
                <Link
                  href="/login"
                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Member Login
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-emerald-700 animate-spin" />
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
