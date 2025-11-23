import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { profileService } from '@/lib/profile-service';
import { UserProfile } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Save, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const CAREER_OPTIONS = ['IT', 'Management', 'Finance', 'Marketing', 'Sales', 'HR', 'Operations', 'Design', 'Education', 'Healthcare'];

export function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    try {
      const data = await profileService.getProfile(user.id);
      if (data) {
        setProfile(data);
      } else {
        setProfile({ id: user.id, email: user.email, username: user.username });
      }
    } catch (error: any) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validate required arrays
    if (!Array.isArray(profile.skills)) {
      toast.error('Skills must be an array');
      return;
    }
    if (!Array.isArray(profile.career_interests)) {
      toast.error('Career interests must be an array');
      return;
    }

    setSaving(true);
    try {
      // Build profile data object with exact database schema (snake_case)
      const profileData: Partial<UserProfile> = {
        full_name: profile.full_name?.trim() || '',
        age: profile.age ? Number(profile.age) : undefined,
        education: profile.education?.trim() || '',
        experience_years: profile.experience_years ? Number(profile.experience_years) : undefined,
        skills: Array.isArray(profile.skills) ? profile.skills.filter(s => s.trim()) : [],
        location_preference: profile.location_preference?.trim() || '',
        salary_expectation: profile.salary_expectation?.trim() || '',
        career_interests: Array.isArray(profile.career_interests) ? profile.career_interests.filter(i => i.trim()) : [],
      };

      console.log('Saving profile with schema-matched data:', JSON.stringify(profileData, null, 2));
      
      const result = await profileService.updateProfile(user.id, profileData);
      console.log('Profile saved successfully:', result);
      
      toast.success('Profile updated successfully!');
      
      // Reload profile to show saved data
      await loadProfile();
    } catch (error: any) {
      console.error('Profile save error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !profile.skills?.includes(skillInput.trim())) {
      setProfile({
        ...profile,
        skills: [...(profile.skills || []), skillInput.trim()],
      });
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setProfile({
      ...profile,
      skills: profile.skills?.filter((s) => s !== skill),
    });
  };

  const toggleCareerInterest = (interest: string) => {
    const current = profile.career_interests || [];
    if (current.includes(interest)) {
      setProfile({
        ...profile,
        career_interests: current.filter((i) => i !== interest),
      });
    } else {
      setProfile({
        ...profile,
        career_interests: [...current, interest],
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-8 animate-fade-in">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="gradient-bg p-3 rounded-full">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Your Profile</CardTitle>
              <CardDescription>Complete your profile to get personalized job recommendations</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={profile.full_name || ''}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={profile.age || ''}
                  onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || undefined })}
                  placeholder="25"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="education">Education</Label>
              <Input
                id="education"
                value={profile.education || ''}
                onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                placeholder="Bachelor's in Computer Science"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_years">Years of Experience</Label>
              <Input
                id="experience_years"
                type="number"
                value={profile.experience_years || ''}
                onChange={(e) => setProfile({ ...profile, experience_years: parseInt(e.target.value) || undefined })}
                placeholder="3"
              />
            </div>

            <div className="space-y-2">
              <Label>Skills</Label>
              <div className="flex space-x-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Add a skill and press Enter"
                />
                <Button type="button" onClick={addSkill} variant="outline">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.skills?.map((skill) => (
                  <Badge key={skill} variant="secondary" className="cursor-pointer" onClick={() => removeSkill(skill)}>
                    {skill} ×
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location_preference">Location Preference</Label>
                <Input
                  id="location_preference"
                  value={profile.location_preference || ''}
                  onChange={(e) => setProfile({ ...profile, location_preference: e.target.value })}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_expectation">Salary Expectation</Label>
                <Input
                  id="salary_expectation"
                  value={profile.salary_expectation || ''}
                  onChange={(e) => setProfile({ ...profile, salary_expectation: e.target.value })}
                  placeholder="$80,000 - $100,000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Career Interests</Label>
              <div className="flex flex-wrap gap-2">
                {CAREER_OPTIONS.map((interest) => (
                  <Badge
                    key={interest}
                    variant={profile.career_interests?.includes(interest) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleCareerInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={saving} className="w-full">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Profile
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
