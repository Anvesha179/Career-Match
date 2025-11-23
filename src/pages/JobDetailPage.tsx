import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsService } from '@/lib/jobs-service';
import { Job } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, MapPin, DollarSign, Briefcase, Clock, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (id) {
      loadJob(id);
    }
  }, [id]);

  const loadJob = async (jobId: string) => {
    try {
      const data = await jobsService.getJobById(jobId);
      setJob(data);
    } catch (error: any) {
      toast.error('Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    setApplied(true);
    toast.success('Application submitted successfully!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Job not found</p>
          <Button onClick={() => navigate('/jobs')} className="mt-4">
            Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8 animate-fade-in">
      <Button variant="ghost" onClick={() => navigate('/jobs')} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Jobs
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-3xl">{job.job_title}</CardTitle>
              <CardDescription className="flex items-center space-x-1 text-lg">
                <Briefcase className="h-5 w-5" />
                <span>{job.company_name}</span>
              </CardDescription>
            </div>
            {job.industry && <Badge variant="outline" className="text-lg px-4 py-1">{job.industry}</Badge>}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <MapPin className="h-5 w-5" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <DollarSign className="h-5 w-5" />
              <span>{job.salary_range}</span>
            </div>
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Clock className="h-5 w-5" />
              <span>{job.experience_requirement}+ years exp.</span>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-3">Required Skills</h3>
            <div className="flex flex-wrap gap-2">
              {job.required_skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="text-sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-semibold mb-3">Job Description</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{job.job_description}</p>
          </div>

          <Separator />

          <div className="flex space-x-4">
            {applied ? (
              <Button disabled className="flex-1">
                <CheckCircle className="h-4 w-4 mr-2" />
                Applied Successfully
              </Button>
            ) : (
              <Button onClick={handleApply} className="flex-1">
                Apply Now
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
