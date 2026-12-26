import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'next/navigation'
import { Lock, LogOut, User, Settings, Badge, Shield, Calendar, Folder, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/lib/auth-store'
import { maskPhoneNumber } from '@/lib/secure-storage'

export default function ManageAccountPage() {
  const { user, isAuthenticated, updateProfile, logout } = useAuthStore()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const nextUrl = searchParams.get('next') || '/'

  const [name, setName] = useState(user?.name || '')
  const [age, setAge] = useState(user?.age || '')
  const [gender, setGender] = useState(user?.gender || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [occupation, setOccupation] = useState(user?.occupation || '')
  const [college, setCollege] = useState(user?.college || '')
  const [course, setCourse] = useState(user?.course || '')

  // Vibe answers
  const [sleep, setSleep] = useState(user?.answers?.sleep?.value || '')
  const [food, setFood] = useState(user?.answers?.food?.value || '')
  const [nonvegKitchen, setNonvegKitchen] = useState(user?.answers?.['nonveg_kitchen']?.value || 'no')
  const [cleanliness, setCleanliness] = useState(
    user?.answers?.cleanliness?.value !== undefined ? String(user?.answers?.cleanliness?.value) : '3'
  )
  const [guests, setGuests] = useState(user?.answers?.guests?.value || 'never')
  const [smoking, setSmoking] = useState(user?.answers?.smoking?.value || 'no')
  const [drinking, setDrinking] = useState(user?.answers?.drinking?.value || 'no')
  const [workHours, setWorkHours] = useState(user?.answers?.work_hours?.value || 'day')
  const [socialMood, setSocialMood] = useState(user?.answers?.social_mood?.value || 'balanced')
  const [noise, setNoise] = useState(user?.answers?.noise?.value !== undefined ? String(user?.answers?.noise?.value) : '3')

  const handleSave = async () => {
    const updatedUser = {
      name: name.trim() || undefined,
      age: age ? Number(age) : undefined,
      gender,
      bio: bio.trim() || undefined,
      occupation,
      college,
      course,
      answers: {
        sleep: { value: sleep, dealbreaker: false },
        food: { value: food, dealbreaker: false },
        nonveg_kitchen: { value: nonvegKitchen, dealbreaker: false },
        cleanliness: { value: cleanliness, dealbreaker: false },
        guests: { value: guests, dealbreaker: false },
        smoking: { value: smoking, dealbreaker: false },
        drinking: { value: drinking, dealbreaker: false },
        work_hours: { value: workHours, dealbreaker: false },
        social_mood: { value: socialMood, dealbreaker: false },
        noise: { value: noise, dealbreaker: false },
      },
    }

    try {
      await updateProfile(updatedUser as any)
      // Show success - in a real app, would use toast
      // navigate('/') // Optional: redirect home after save
    } catch (error) {
      // Show error
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="max-w-md mx-auto">
          <h2 className="text-xl font-bold text-ink-primary mb-4">Sign in required</h2>
          <p className="text-ink-secondary mb-6">
            Please sign in to access your manage account page.
          </p>
          <Link
            href='/login?next=/manage-account'
            className="inline-flex items-center gap-2 rounded-xl border border-border-default bg-surface px-4 text-sm font-medium text-ink-primary hover:border-border-strong hover:bg-subtle"
          >
            Sign in
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 3h4m2 4H4m6 8L16 4m0 0-4 4m4-4L8 4" />
            </svg>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <section className="py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader className="pb-4 border-b border-border-default">
            <h2 className="text-2xl font-bold text-ink-primary">
              Manage Account
            </h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              
              {/* Profile Information Section */}
              <div>
                <h3 className="text font-medium text-ink-secondary mb-3">Profile Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ink-secondary mb-1.5">Full Name</label>
                    <Input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Your full name"
                      className="rounded-xl border border-border-default bg-surface px-4 py-3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink-secondary mb-1.5">Age</label>
                    <Input
                      type="number"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      placeholder="e.g., 21"
                      className="rounded-xl border border-border-default bg-surface px-4 py-3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink-secondary mb-1.5">Gender</label>
                    <Select value={gender} onValueChange={setGender}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-4 py-3">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink-secondary mb-1.5">Occupation</label>
                    <Input
                      value={occupation}
                      onChange={e => setOccupation(e.target.value)}
                      placeholder="College or work"
                      className="rounded-xl border border-border-default bg-surface px-4 py-3"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-secondary mb-1.5">Bio</label>
                  <Input
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="What should a roommate know?"
                    className="rounded-xl border border-border-default bg-surface px-4 py-3"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink-secondary mb-1.5">College</label>
                  <Input
                    value={college}
                    onChange={e => setCollege(e.target.value)}
                    placeholder="College name"
                    className="rounded-xl border border-border-default bg-surface px-4 py-3"
                  />
                  <div className="mt-2">
                    <label className="block text-sm font-medium text-ink-secondary mb-1.5">Course</label>
                    <Input
                      value={course}
                      onChange={e => setCourse(e.target.value)}
                      placeholder="Course of study"
                      className="rounded-xl border border-border-default bg-surface px-4 py-3"
                    />
                  </div>
                </div>
              </div>

              {/* Vibe Preferences Section */}
              <div>
                <h3 className="text font-medium text-ink-secondary mb-3">Vibe Preferences</h3>
                <p className="text-xs text-ink-secondary mb-2">
                  Update your lifestyle answers — matches will recalculate automatically
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Sleep Schedule</label>
                    <Select value={sleep} onValueChange={setSleep}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Sleep schedule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="early">Early bird</SelectItem>
                        <SelectItem value="normal">Normal schedule</SelectItem>
                        <SelectItem value="night">Night owl</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Food Preference</label>
                    <Select value={food} onValueChange={setFood}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Food preference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="veg">Vegetarian</SelectItem>
                        <SelectItem value="non_veg">Non-vegetarian</SelectItem>
                        <SelectItem value="eggetarian">Eggetarian</SelectItem>
                        <SelectItem value="no_preference">No preference</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Non-Veg Kitchen</label>
                    <Select value={nonvegKitchen} onValueChange={setNonvegKitchen}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Non-veg kitchen" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Cleanliness</label>
                    <Select value={cleanliness} onValueChange={setCleanliness}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="1 = relaxed, 5 = very tidy" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 (Relaxed)</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                        <SelectItem value="4">4</SelectItem>
                        <SelectItem value="5">5 (Very tidy)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Guests</label>
                    <Select value={guests} onValueChange={setGuests}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="How often" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="never">Never</SelectItem>
                        <SelectItem value="rarely">Rarely</SelectItem>
                        <SelectItem value="sometimes">Sometimes</SelectItem>
                        <SelectItem value="often">Often</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Smoking</label>
                    <Select value={smoking} onValueChange={setSmoking}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Smoking" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No smoking</SelectItem>
                        <SelectItem value="outside_only">Outside only</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Drinking</label>
                    <Select value={drinking} onValueChange={setDrinking}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Drinking" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No</SelectItem>
                        <SelectItem value="occasionally">Occasionally</SelectItem>
                        <SelectItem value="yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Work Hours</label>
                    <Select value={workHours} onValueChange={setWorkHours}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Work hours" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="day">Day</SelectItem>
                        <SelectItem value="evening">Evening</SelectItem>
                        <SelectItem value="night">Night</SelectItem>
                        <SelectItem value="irregular">Irregular</SelectItem>
                        <SelectItem value="work_from_home">Work from home</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-secondary mb-1.5">Social Mood</label>
                    <Select value={socialMood} onValueChange={setSocialMood}>
                      <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                        <SelectValue placeholder="Social mood" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daytime_party">Daytime party</SelectItem>
                        <SelectItem value="nighttime_party">Nighttime party</SelectItem>
                        <SelectItem value="balanced">Balanced</SelectItem>
                        <SelectItem value="chill">Chill homebody</SelectItem>
                        <SelectItem value="focused">Focused</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">Noise Level</label>
                  <Select value={noise} onValueChange={setNoise}>
                    <SelectTrigger className="rounded-xl border border-border-default bg-surface px-3 py-2">
                      <SelectValue placeholder="Noise level 1-5" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 (Relaxed)</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                      <SelectItem value="3">3</SelectItem>
                      <SelectItem value="4">4</SelectItem>
                      <SelectItem value="5">5 (Very tolerant)</SelectItem>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Account Actions */}
              <div className="mt-8 pt-8 border-t border-border-default">
                <Button
                  type="submit"
                  onClick={handleSave}
                  className="w-full py-3 rounded-xl bg-accent-teal text-white font-medium text-sm transition-colors hover:bg-accent-teal/90"
                >
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() => logout()}
                  className="w-full py-3 rounded-xl mt-2 border border-border-default text-ink-primary font-medium text-sm transition-colors hover:border-border-strong hover:bg-subtle"
                >
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}