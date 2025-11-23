import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { profileService } from '@/lib/profile-service';
import { jobsService } from '@/lib/jobs-service';
import { supabase } from '@/lib/supabase';
import { Job, UserProfile, JobRecommendation } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, TrendingUp, MapPin, DollarSign, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function RecommendationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      const profileData = await profileService.getProfile(user.id);
      setProfile(profileData);
      
      if (profileData && profileData.skills && profileData.skills.length > 0) {
        await generateRecommendations(profileData);
      }
    } catch (error: any) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = async (userProfile: UserProfile) => {
    setGenerating(true);
    try {
      const jobs = await jobsService.getAllJobs();

      const prompt = `You are a job recommendation AI. Analyze the user profile and match them with suitable jobs.

User Profile:
- Skills: ${userProfile.skills?.join(', ') || 'None'}
- Experience: ${userProfile.experience_years || 0} years
- Education: ${userProfile.education || 'Not specified'}
- Location Preference: ${userProfile.location_preference || 'Any'}
- Salary Expectation: ${userProfile.salary_expectation || 'Not specified'}
- Career Interests: ${userProfile.career_interests?.join(', ') || 'Any'}

Available Jobs:
${jobs.map((job, idx) => `
${idx + 1}. ${job.job_title} at ${job.company_name}
   - Required Skills: ${job.required_skills.join(', ')}
   - Experience: ${job.experience_requirement} years
   - Location: ${job.location}
   - Salary: ${job.salary_range}
   - Industry: ${job.industry || 'Not specified'}
`).join('')}

For each job, provide:
1. A match score from 0-100
2. A brief explanation (2-3 sentences) of why it matches or doesn't match

Return a JSON array with this exact format:
[
  {
    "jobIndex": 0,
    "matchScore": 85,
    "reasoning": "Strong match because..."
  }
]

Only include jobs with a match score of 40 or higher. Sort by match score descending.`;

      const { data, error } = await supabase.functions.invoke('onspace-ai', {
        body: {
          prompt,
          config: {
            provider: 'openai',
            model: 'gpt-4o-mini',
            temperature: 0.3,
          },
        },
      });

      if (error) throw error;

      const aiResponse = data.response;
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      
      if (!jsonMatch) {
        throw new Error('Invalid AI response format');
      }

      const matches = JSON.parse(jsonMatch[0]);
      
      const recommendationsData: JobRecommendation[] = matches
        .map((match: any) => ({
          job: jobs[match.jobIndex],
          matchScore: match.matchScore,
          reasoning: match.reasoning,
        }))
        .filter((rec: JobRecommendation) => rec.job);

      setRecommendations(recommendationsData);
    } catch (error: any) {
      console.error('Recommendation error:', error);
      toast.error('Failed to generate recommendations');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile || !profile.skills || profile.skills.length === 0) {
    return (
      <div className="container max-w-4xl py-8">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please complete your profile with skills and preferences to get personalized job recommendations.
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/profile')} className="mt-4">
          Complete Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-8 animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold gradient-text">AI Job Recommendations</h1>
          <p className="text-muted-foreground text-lg">
            Personalized matches based on your profile
          </p>
        </div>

        {generating && (
          <Card className="glass-effect">
            <CardContent className="py-8 text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Analyzing jobs and generating recommendations...</p>
            </CardContent>
          </Card>
        )}

        {!generating && recommendations.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No recommendations available yet.</p>
              <Button onClick={() => generateRecommendations(profile)} className="mt-4">
                Generate Recommendations
              </Button>
            </CardContent>
          </Card>
        )}

        {!generating && recommendations.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">
                Found {recommendations.length} matching {recommendations.length === 1 ? 'job' : 'jobs'}
              </p>
              <Button variant="outline" onClick={() => generateRecommendations(profile)}>
                Refresh Recommendations
              </Button>
            </div>

            {recommendations.map((rec, idx) => (
              <Card key={rec.job.id} className="card-hover cursor-pointer" onClick={() => navigate(`/jobs/${rec.job.id}`)}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-2xl">{rec.job.job_title}</CardTitle>
                      <CardDescription className="text-base">{rec.job.company_name}</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold gradient-text">{rec.matchScore}%</div>
                      <p className="text-sm text-muted-foreground">Match Score</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={rec.matchScore} className="h-2" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2" />
                      {rec.job.location}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <DollarSign className="h-4 w-4 mr-2" />
                      {rec.job.salary_range}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {rec.job.required_skills.slice(0, 5).map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm font-medium mb-2">Why this matches:</p>
                    <p className="text-sm text-muted-foreground">{rec.reasoning}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
