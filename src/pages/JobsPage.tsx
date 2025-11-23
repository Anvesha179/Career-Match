import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsService } from '@/lib/jobs-service';
import { Job } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, MapPin, DollarSign, Briefcase, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [searchTerm, jobs]);

  const loadJobs = async () => {
    try {
      const data = await jobsService.getAllJobs();
      setJobs(data);
      setFilteredJobs(data);
    } catch (error: any) {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filterJobs = () => {
    if (!searchTerm.trim()) {
      setFilteredJobs(jobs);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = jobs.filter(
      (job) =>
        job.job_title.toLowerCase().includes(term) ||
        job.company_name.toLowerCase().includes(term) ||
        job.location.toLowerCase().includes(term) ||
        job.required_skills.some((skill) => skill.toLowerCase().includes(term))
    );
    setFilteredJobs(filtered);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold gradient-text">Explore Opportunities</h1>
          <p className="text-muted-foreground text-lg">Discover your next career move</p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title, company, location, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={() => navigate('/recommendations')} className="whitespace-nowrap">
            <TrendingUp className="h-4 w-4 mr-2" />
            Get Recommendations
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => (
            <Card
              key={job.id}
              className="card-hover cursor-pointer"
              onClick={() => navigate(`/jobs/${job.id}`)}
            >
              <CardHeader>
                <CardTitle className="text-xl">{job.job_title}</CardTitle>
                <CardDescription className="flex items-center space-x-1">
                  <Briefcase className="h-4 w-4" />
                  <span>{job.company_name}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-1" />
                  {job.location}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4 mr-1" />
                  {job.salary_range}
                </div>
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                  {job.required_skills.length > 3 && (
                    <Badge variant="outline">+{job.required_skills.length - 3}</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No jobs found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
