import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ProtectedRoute from '../components/ProtectedRoute'
import {
  addBlogPost,
  addEducation,
  addExperience,
  addProject,
  addSkill,
  deleteBlogPost,
  deleteEducation,
  deleteExperience,
  deleteProject,
  deleteSkill,
  getPortfolioData,
  reorderProjects,
  updateProfile,
  updateProject,
} from '../components/queries'
import type {
  BlogPostPayload,
  EducationPayload,
  ExperiencePayload,
  ProfilePayload,
  ProjectPayload,
} from '../components/queries'

export const Route = createFileRoute('/tedi')({
  loader: () => getPortfolioData({ data: { language: 'tr' } }),
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: AdminPanelWrapper,
})

function AdminPanelWrapper() {
  return (
    <ProtectedRoute>
      <AdminPanel />
    </ProtectedRoute>
  )
}

function AdminPanel() {
  const data = Route.useLoaderData()
  const { i18n, t } = useTranslation()

  // Language state for Profile, Projects and Experience - sync with i18n language
  const [profileLanguage, setProfileLanguage] = useState<'en' | 'tr'>(
    i18n.language as 'en' | 'tr',
  )
  const [projectLanguage, setProjectLanguage] = useState<'en' | 'tr'>(
    i18n.language as 'en' | 'tr',
  )
  const [experienceLanguage, setExperienceLanguage] = useState<'en' | 'tr'>(
    i18n.language as 'en' | 'tr',
  )
  const [educationLanguage, setEducationLanguage] = useState<'en' | 'tr'>(
    i18n.language as 'en' | 'tr',
  )
  const [education, setEducation] = useState(data.education)
  const [newEducation, setNewEducation] =
    useState<Partial<EducationPayload> | null>(null)

  // Veritabanı boşsa formun çökmemesi için varsayılan değerlerle başlatıyoruz
  const [profile, setProfile] = useState<ProfilePayload>(() => {
    const defaultProfile: ProfilePayload = {
      name: '',
      roleLine: '',
      bio: '',
      email: '',
      githubUrl: '',
      linkedinUrl: '',
      cvUrl: '',
      location: t('admin.profile.defaultLocation'),
      school: '',
      department: '',
      years: '',
      gpa: '',
      language: profileLanguage,
    }
    return data.profile
      ? {
          ...data.profile,
          years: data.profile.years ?? undefined,
          gpa: data.profile.gpa ?? undefined,
          cvUrl: data.profile.cvUrl ?? '',
          language: profileLanguage,
        }
      : defaultProfile
  })
  const [isSaving, setIsSaving] = useState(false)
  const [newSkill, setNewSkill] = useState({ group: '', name: '' })
  const [isAddingSkill, setIsAddingSkill] = useState(false)
  const [rawSkills, setRawSkills] = useState(data.rawSkills )
  const [newProject, setNewProject] = useState<Partial<ProjectPayload> | null>(
    null,
  )
  const [newExperience, setNewExperience] =
    useState<Partial<ExperiencePayload> | null>(null)
  const [projects, setProjects] = useState(data.projects )
  // Proje id → düzenlenen görsel listesi (her satıra bir öğe)
  const [imageDrafts, setImageDrafts] = useState<Partial<Record<number, string>>>({})
  const [experience, setExperience] = useState(data.experience )
  const [blogPosts, setBlogPosts] = useState(data.blogPosts)
  const [newBlogPost, setNewBlogPost] = useState<Partial<BlogPostPayload> | null>(null)
  const [blogLanguage, setBlogLanguage] = useState<'en' | 'tr'>(i18n.language as 'en' | 'tr')

  // Sync language states with i18n language changes
  useEffect(() => {
    const lang = i18n.language as 'en' | 'tr'
    setProfileLanguage(lang)
    setProjectLanguage(lang)
    setExperienceLanguage(lang)
    setEducationLanguage(lang)
    setBlogLanguage(lang)
  }, [i18n.language])

  // Dil değiştiğinde veriyi yeniden yükle
  useEffect(() => {
    const loadData = async () => {
      try {
        const newData = await (getPortfolioData as any)({
          data: { language: profileLanguage },
        })
        const defaultProfile: ProfilePayload = {
          name: '',
          roleLine: '',
          bio: '',
          email: '',
          githubUrl: '',
          linkedinUrl: '',
          cvUrl: '',
          location: t('admin.profile.defaultLocation'),
          school: '',
          department: '',
          years: '',
          gpa: '',
          language: profileLanguage,
        }
        setProfile(
          newData.profile
            ? { ...newData.profile, cvUrl: newData.profile.cvUrl ?? '', language: profileLanguage }
            : defaultProfile,
        )
      } catch (error) {
        console.error('Failed to load profile data:', error)
      }
    }
    loadData()
  }, [profileLanguage, t])

  // Projects verilerini dile göre güncelle
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const newData = await (getPortfolioData as any)({
          data: { language: projectLanguage },
        })
        setProjects(newData.projects || [])
      } catch (error) {
        console.error('Failed to load projects:', error)
      }
    }
    loadProjects()
  }, [projectLanguage])

  // Eğitim verilerini dile göre güncelle
  useEffect(() => {
    const loadEducation = async () => {
      try {
        const newData = await (getPortfolioData as any)({
          data: { language: educationLanguage },
        })
        setEducation(newData.education || [])
      } catch (error) {
        console.error('Failed to load education:', error)
      }
    }
    loadEducation()
  }, [educationLanguage])

  // Experience verilerini dile göre güncelle
  useEffect(() => {
    const loadExperience = async () => {
      try {
        const newData = await (getPortfolioData as any)({
          data: { language: experienceLanguage },
        })
        setExperience(newData.experience || [])
      } catch (error) {
        console.error('Failed to load experience:', error)
      }
    }
    loadExperience()
  }, [experienceLanguage])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      // Server function çağrısı with language
      await (updateProfile as any)({
        data: { ...profile, language: profileLanguage },
      })
      // Veriyi yenilemek için yeniden yükle
      const newData = await (getPortfolioData as any)({
        data: { language: profileLanguage },
      })
      setProfile(newData.profile || profile)
      alert(t('admin.messages.profileUpdated'))
    } catch (error) {
      alert(t('admin.messages.profileUpdateFailed'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSkill.group || !newSkill.name) return
    setIsAddingSkill(true)
    try {
      await (addSkill as any)({ data: newSkill })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: profileLanguage },
      })
      setRawSkills(newData.rawSkills || [])
      setNewSkill({ group: '', name: '' })
    } catch (error) {
      alert(t('admin.messages.skillAddFailed'))
    } finally {
      setIsAddingSkill(false)
    }
  }

  const handleDeleteSkill = async (id: number) => {
    if (!confirm(t('admin.messages.confirmDelete'))) return
    try {
      await (deleteSkill as any)({ data: { id } })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: profileLanguage },
      })
      setRawSkills(newData.rawSkills || [])
    } catch (error) {
      alert(t('admin.messages.skillDeleteFailed'))
    }
  }

  const handleAddProject = async () => {
    if (!newProject || !newProject.name || !newProject.description) return
    try {
      await (addProject as any)({
        data: {
          ...newProject,
          tagline: newProject.tagline || '',
          tech: newProject.tech || [],
          language: projectLanguage,
        },
      })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: projectLanguage },
      })
      setProjects(newData.projects || [])
      setNewProject(null)
      alert(t('admin.messages.projectAdded'))
    } catch (error) {
      alert(t('admin.messages.projectAddFailed'))
    }
  }

  const linesToList = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

  const handleSaveProjectImages = async (project: any) => {
    const draft = imageDrafts[project.id]
    if (draft === undefined) return
    try {
      await (updateProject as any)({
        data: {
          id: project.id,
          name: project.name,
          tagline: project.tagline,
          description: project.description,
          tech: project.tech,
          href: project.href ?? undefined,
          images: linesToList(draft),
          language: project.language,
        },
      })
      const newData = await (getPortfolioData as any)({
        data: { language: projectLanguage },
      })
      setProjects(newData.projects || [])
      setImageDrafts(({ [project.id]: _saved, ...rest }) => rest)
      alert(t('admin.projects.imagesSaved'))
    } catch (error) {
      alert(t('admin.projects.imagesFailed'))
    }
  }

  const handleMoveProject = async (index: number, step: -1 | 1) => {
    const target = index + step
    if (target < 0 || target >= projects.length) return
    const next = [...projects]
    ;[next[index], next[target]] = [next[target], next[index]]
    setProjects(next)
    try {
      await (reorderProjects as any)({
        data: { ids: next.map((p: any) => p.id) },
      })
    } catch (error) {
      setProjects(projects)
      alert(t('admin.projects.reorderFailed'))
    }
  }

  const handleDeleteProject = async (id: number) => {
    if (!confirm(t('admin.messages.confirmDelete'))) return
    try {
      await (deleteProject as any)({ data: { id } })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: projectLanguage },
      })
      setProjects(newData.projects || [])
    } catch (error) {
      alert(t('admin.messages.projectDeleteFailed'))
    }
  }

  const handleAddExperience = async () => {
    if (
      !newExperience ||
      !newExperience.role ||
      !newExperience.company ||
      !newExperience.period
    )
      return
    try {
      await (addExperience as any)({
        data: {
          ...newExperience,
          bullets: newExperience.bullets || [],
          order: 0,
          language: experienceLanguage,
        },
      })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: experienceLanguage },
      })
      setExperience(newData.experience || [])
      setNewExperience(null)
      alert(t('admin.messages.experienceAdded'))
    } catch (error) {
      alert(t('admin.messages.experienceAddFailed'))
    }
  }

  const handleAddEducation = async () => {
    if (!newEducation?.school || !newEducation.department) return
    try {
      await (addEducation as any)({
        data: {
          ...newEducation,
          order: Number(newEducation.order) || 0,
          language: educationLanguage,
        },
      })
      const newData = await (getPortfolioData as any)({
        data: { language: educationLanguage },
      })
      setEducation(newData.education || [])
      setNewEducation(null)
    } catch (error) {
      alert(t('admin.educationList.addFailed'))
    }
  }

  const handleDeleteEducation = async (id: number) => {
    if (!confirm(t('admin.messages.confirmDelete'))) return
    try {
      await (deleteEducation as any)({ data: { id } })
      const newData = await (getPortfolioData as any)({
        data: { language: educationLanguage },
      })
      setEducation(newData.education || [])
    } catch (error) {
      alert(t('admin.educationList.deleteFailed'))
    }
  }

  const handleDeleteExperience = async (id: number) => {
    if (!confirm(t('admin.messages.confirmDelete'))) return
    try {
      await (deleteExperience as any)({ data: { id } })
      // Veriyi yeniden yükle ve state'i güncelle
      const newData = await (getPortfolioData as any)({
        data: { language: experienceLanguage },
      })
      setExperience(newData.experience || [])
    } catch (error) {
      alert(t('admin.messages.experienceDeleteFailed'))
    }
  }

  useEffect(() => {
    const loadBlogPosts = async () => {
      try {
        const newData = await (getPortfolioData as any)({ data: { language: blogLanguage } })
        setBlogPosts(newData.blogPosts || [])
      } catch (error) {
        console.error('Failed to load blog posts:', error)
      }
    }
    loadBlogPosts()
  }, [blogLanguage])

  const handleAddBlogPost = async () => {
    if (!newBlogPost?.title || !newBlogPost.excerpt || !newBlogPost.href) return
    try {
      await (addBlogPost as any)({
        data: {
          ...newBlogPost,
          tags: newBlogPost.tags || [],
          language: blogLanguage,
        },
      })
      const newData = await (getPortfolioData as any)({ data: { language: blogLanguage } })
      setBlogPosts(newData.blogPosts || [])
      setNewBlogPost(null)
      alert(t('admin.messages.blogPostAdded'))
    } catch (error) {
      alert(t('admin.messages.blogPostAddFailed'))
    }
  }

  const handleDeleteBlogPost = async (id: number) => {
    if (!confirm(t('admin.messages.confirmDelete'))) return
    try {
      await (deleteBlogPost as any)({ data: { id } })
      const newData = await (getPortfolioData as any)({ data: { language: blogLanguage } })
      setBlogPosts(newData.blogPosts || [])
    } catch (error) {
      alert(t('admin.messages.blogPostDeleteFailed'))
    }
  }

  return (
    <div className="h-screen overflow-y-auto bg-gray-900 text-white">
      <div className="max-w-2xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-8">{t('admin.title')}</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10"
        >
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h2 className="text-xl font-semibold">
              {t('admin.profile.title')}
            </h2>
            <select
              value={profileLanguage}
              onChange={(e) =>
                setProfileLanguage(e.target.value as 'en' | 'tr')
              }
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-sm outline-none focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.name')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.name || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.roleLine')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.roleLine || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    roleLine: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.email')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.email || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.location')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.location || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.githubUrl')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.githubUrl || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    githubUrl: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.linkedinUrl')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                value={profile.linkedinUrl || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    linkedinUrl: e.target.value,
                  }))
                }
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-white/50">
                {t('admin.profile.cvUrl')}
              </label>
              <input
                className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 text-sm"
                placeholder={t('admin.profile.cvUrlPlaceholder')}
                value={(profile as any).cvUrl || ''}
                onChange={(e) =>
                  setProfile((prev: ProfilePayload) => ({
                    ...prev,
                    cvUrl: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-white/50">
              {t('admin.profile.bio')}
            </label>
            <textarea
              className="bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-blue-500 h-32 text-sm"
              value={profile.bio || ''}
              onChange={(e) =>
                setProfile((prev: ProfilePayload) => ({
                  ...prev,
                  bio: e.target.value,
                }))
              }
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 py-3 rounded-lg font-semibold transition"
          >
            {isSaving ? t('admin.profile.saving') : t('admin.profile.save')}
          </button>
        </form>

        {/* Skills Management Section */}
        <div className="mt-12 space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10">
          <h2 className="text-xl font-semibold border-b border-white/10 pb-2">
            {t('admin.skills.title')}
          </h2>

          <form onSubmit={handleAddSkill} className="flex gap-2">
            <input
              placeholder={t('admin.skills.groupPlaceholder')}
              className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={newSkill.group}
              onChange={(e) =>
                setNewSkill((prev) => ({ ...prev, group: e.target.value }))
              }
            />
            <input
              placeholder={t('admin.skills.skillNamePlaceholder')}
              className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
              value={newSkill.name}
              onChange={(e) =>
                setNewSkill((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <button
              type="submit"
              disabled={isAddingSkill}
              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-medium transition"
            >
              {t('admin.skills.add')}
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {rawSkills.map((skill: any) => (
              <div
                key={skill.id}
                className="flex items-center justify-between bg-white/5 px-3 py-2 rounded border border-white/5"
              >
                <span className="text-sm">
                  <span className="text-white/40">{skill.group}:</span>{' '}
                  {skill.name}
                </span>
                <button
                  onClick={() => handleDeleteSkill(skill.id)}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  {t('admin.skills.delete')}
                </button>
              </div>
            ))}
          </div>

          <div className="text-xs text-white/40 italic">
            {t('admin.skills.note')}
          </div>
        </div>

        {/* Projects Management Section */}
        <div className="mt-12 space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h2 className="text-xl font-semibold">
              {t('admin.projects.title')}
            </h2>
            <select
              value={projectLanguage}
              onChange={(e) =>
                setProjectLanguage(e.target.value as 'en' | 'tr')
              }
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-sm outline-none focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {projects.map((project: any, index: number) => (
              <div
                key={project.id}
                className="bg-white/5 border border-white/10 rounded p-3 space-y-2"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {project.name}
                    </p>
                    <p className="text-white/60 text-xs">{project.tagline}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleMoveProject(index, -1)}
                      disabled={index === 0}
                      aria-label={t('admin.projects.moveUp')}
                      className="text-white/60 hover:text-white disabled:opacity-25 text-xs px-1"
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => handleMoveProject(index, 1)}
                      disabled={index === projects.length - 1}
                      aria-label={t('admin.projects.moveDown')}
                      className="text-white/60 hover:text-white disabled:opacity-25 text-xs px-1"
                    >
                      ▼
                    </button>
                    <button
                      onClick={() => handleDeleteProject(project.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      {t('admin.projects.delete')}
                    </button>
                  </div>
                </div>
                <textarea
                  placeholder={t('admin.projects.imagesPlaceholder')}
                  className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-xs font-mono outline-none focus:border-blue-500 h-16"
                  value={
                    imageDrafts[project.id] ?? (project.images || []).join('\n')
                  }
                  onChange={(e) =>
                    setImageDrafts((prev) => ({
                      ...prev,
                      [project.id]: e.target.value,
                    }))
                  }
                />
                {imageDrafts[project.id] !== undefined && (
                  <button
                    onClick={() => handleSaveProjectImages(project)}
                    className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs font-medium transition"
                  >
                    {t('admin.projects.imagesSave')}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">
              {t('admin.projects.addNew')} ({projectLanguage.toUpperCase()})
            </h3>
            <div className="space-y-2">
              <input
                placeholder={t('admin.projects.namePlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newProject?.name || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.projects.taglinePlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newProject?.tagline || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    tagline: e.target.value,
                  }))
                }
              />
              <textarea
                placeholder={t('admin.projects.descriptionPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500 h-20"
                value={newProject?.description || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.projects.techPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newProject?.tech?.join(', ') || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    tech: e.target.value
                      .split(',')
                      .map((tech: string) => tech.trim()),
                  }))
                }
              />
              <input
                placeholder={t('admin.projects.hrefPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newProject?.href || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    href: e.target.value,
                  }))
                }
              />
              <textarea
                placeholder={t('admin.projects.imagesPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm font-mono outline-none focus:border-blue-500 h-16"
                value={newProject?.images?.join('\n') || ''}
                onChange={(e) =>
                  setNewProject((prev: any) => ({
                    ...prev,
                    images: e.target.value.split('\n'),
                  }))
                }
              />
              <button
                onClick={handleAddProject}
                className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                {t('admin.projects.add')}
              </button>
            </div>
          </div>
        </div>

        {/* Education Management Section */}
        <div className="mt-12 space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h2 className="text-xl font-semibold">
              {t('admin.educationList.title')}
            </h2>
            <select
              value={educationLanguage}
              onChange={(e) =>
                setEducationLanguage(e.target.value as 'en' | 'tr')
              }
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-sm outline-none focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {education.map((item: any) => (
              <div
                key={item.id}
                className="bg-white/5 border border-white/10 rounded p-3 flex justify-between items-start"
              >
                <div>
                  <p className="text-white font-semibold text-sm">
                    {item.order}. {item.school}
                  </p>
                  <p className="text-white/60 text-xs">
                    {[item.department, item.years, item.gpa]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteEducation(item.id)}
                  className="text-red-400 hover:text-red-300 text-xs"
                >
                  {t('admin.educationList.delete')}
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">
              {t('admin.educationList.addNew')} ({educationLanguage.toUpperCase()})
            </h3>
            <div className="space-y-2">
              <input
                placeholder={t('admin.profile.schoolPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newEducation?.school ?? ''}
                onChange={(e) =>
                  setNewEducation((prev: any) => ({
                    ...prev,
                    school: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.profile.departmentPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newEducation?.department ?? ''}
                onChange={(e) =>
                  setNewEducation((prev: any) => ({
                    ...prev,
                    department: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.educationList.yearsPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newEducation?.years ?? ''}
                onChange={(e) =>
                  setNewEducation((prev: any) => ({
                    ...prev,
                    years: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.profile.gpaPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newEducation?.gpa ?? ''}
                onChange={(e) =>
                  setNewEducation((prev: any) => ({
                    ...prev,
                    gpa: e.target.value,
                  }))
                }
              />
              <input
                type="number"
                placeholder={t('admin.educationList.orderPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newEducation?.order ?? ''}
                onChange={(e) =>
                  setNewEducation((prev: any) => ({
                    ...prev,
                    order: e.target.value,
                  }))
                }
              />
              <button
                onClick={handleAddEducation}
                className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                {t('admin.educationList.add')}
              </button>
            </div>
          </div>
        </div>

        {/* Experience Management Section */}
        <div className="mt-12 space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h2 className="text-xl font-semibold">
              {t('admin.experience.title')}
            </h2>
            <select
              value={experienceLanguage}
              onChange={(e) =>
                setExperienceLanguage(e.target.value as 'en' | 'tr')
              }
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-sm outline-none focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {experience.map((exp: any) => (
              <div
                key={exp.id}
                className="bg-white/5 border border-white/10 rounded p-3 space-y-2"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {exp.role} · {exp.company}
                    </p>
                    <p className="text-white/60 text-xs">
                      {exp.period}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteExperience(exp.id)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    {t('admin.experience.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">
              {t('admin.experience.addNew')} ({experienceLanguage.toUpperCase()}
              )
            </h3>
            <div className="space-y-2">
              <input
                placeholder={t('admin.experience.rolePlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newExperience?.role || ''}
                onChange={(e) =>
                  setNewExperience((prev: any) => ({
                    ...prev,
                    role: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.experience.companyPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newExperience?.company || ''}
                onChange={(e) =>
                  setNewExperience((prev: any) => ({
                    ...prev,
                    company: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.experience.periodPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newExperience?.period || ''}
                onChange={(e) =>
                  setNewExperience((prev: any) => ({
                    ...prev,
                    period: e.target.value,
                  }))
                }
              />
              <input
                placeholder={t('admin.experience.locationPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newExperience?.location || ''}
                onChange={(e) =>
                  setNewExperience((prev: any) => ({
                    ...prev,
                    location: e.target.value,
                  }))
                }
              />
              <textarea
                placeholder={t('admin.experience.bulletsPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500 h-20 resize-y"
                value={newExperience?.bullets?.join('\n') || ''}
                onChange={(e) =>
                  setNewExperience((prev: any) => ({
                    ...prev,
                    bullets: e.target.value.split('\n'),
                  }))
                }
              />
              <button
                onClick={handleAddExperience}
                className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                {t('admin.experience.add')}
              </button>
            </div>
          </div>
        </div>

        {/* Blog Posts Management Section */}
        <div className="mt-12 space-y-6 bg-gray-800 p-6 rounded-xl border border-white/10">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h2 className="text-xl font-semibold">{t('admin.blog.title')}</h2>
            <select
              value={blogLanguage}
              onChange={(e) => setBlogLanguage(e.target.value as 'en' | 'tr')}
              className="bg-white/5 border border-white/10 rounded px-3 py-1 text-sm outline-none focus:border-blue-500"
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {blogPosts.map((post: any) => (
              <div
                key={post.id}
                className="bg-white/5 border border-white/10 rounded p-3 space-y-1"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-white font-semibold text-sm truncate">{post.title}</p>
                    {post.publishedAt && (
                      <p className="text-white/40 text-xs">{post.publishedAt}</p>
                    )}
                    {post.tags?.length > 0 && (
                      <p className="text-white/30 text-xs mt-0.5">{post.tags.join(', ')}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteBlogPost(post.id)}
                    className="text-red-400 hover:text-red-300 text-xs flex-shrink-0"
                  >
                    {t('admin.blog.delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">
              {t('admin.blog.addNew')}
            </h3>
            <div className="space-y-2">
              <input
                placeholder={t('admin.blog.titlePlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newBlogPost?.title || ''}
                onChange={(e) => setNewBlogPost((prev: any) => ({ ...prev, title: e.target.value }))}
              />
              <textarea
                placeholder={t('admin.blog.excerptPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500 h-24 resize-y"
                value={newBlogPost?.excerpt || ''}
                onChange={(e) => setNewBlogPost((prev: any) => ({ ...prev, excerpt: e.target.value }))}
              />
              <input
                placeholder={t('admin.blog.tagsPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newBlogPost?.tags?.join(', ') || ''}
                onChange={(e) =>
                  setNewBlogPost((prev: any) => ({
                    ...prev,
                    tags: e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean),
                  }))
                }
              />
              <input
                placeholder={t('admin.blog.hrefPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newBlogPost?.href || ''}
                onChange={(e) => setNewBlogPost((prev: any) => ({ ...prev, href: e.target.value }))}
              />
              <input
                placeholder={t('admin.blog.publishedAtPlaceholder')}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm outline-none focus:border-blue-500"
                value={newBlogPost?.publishedAt || ''}
                onChange={(e) => setNewBlogPost((prev: any) => ({ ...prev, publishedAt: e.target.value }))}
              />
              <button
                onClick={handleAddBlogPost}
                className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-medium transition"
              >
                {t('admin.blog.add')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
