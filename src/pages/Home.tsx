import { useState } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  BarChart,
  FileText,
  Home as HomeIcon,
  Settings,
  TrendingUp,
  RefreshCw,
  Send,
  Trash2,
  Calendar,
  X,
  Plus,
  Loader2,
  Eye,
  Heart,
  Repeat,
  MessageCircle,
  Users,
  Sparkles
} from 'lucide-react'

// Agent IDs
const CONTENT_GENERATOR_AGENT_ID = "698308476677a9c33281ff29"
const TWEET_PUBLISHER_AGENT_ID = "6983086e9c479543b31bb1df"
const ANALYTICS_AGENT_ID = "698308893bc28fa8d904ac09"

// TypeScript Interfaces based on REAL test responses

// Content Generator Agent Response
interface ContentGeneratorResult {
  tweet_content: string
  thread_tweets: string[]
  hashtags: string[]
  topic_summary: string
  sources: string[]
}

// Tweet Publisher Agent Response
interface TweetPublisherResult {
  posted: boolean
  post_ids: string[]
  post_urls: string[]
  tweet_count: number
  is_thread: boolean
  posted_at: string | null
  confirmation_message: string
}

// Analytics Agent Response
interface EngagementSummary {
  total_likes: number
  total_retweets: number
  total_replies: number
  average_engagement_rate: number
}

interface TopPerformingTweet {
  tweet_text: string
  likes: number
  retweets: number
  replies: number
  engagement_rate: number
  posted_at: string
}

interface HashtagPerformance {
  hashtag: string
  usage_count: number
  average_engagement: number
}

interface AnalyticsResult {
  total_tweets_analyzed: number
  engagement_summary: EngagementSummary
  top_performing_tweets: TopPerformingTweet[]
  best_posting_times: string[]
  content_insights: string[]
  hashtag_performance: HashtagPerformance[]
  recommendations: string[]
}

// Draft Tweet Interface
interface DraftTweet {
  id: string
  content: string
  hashtags: string[]
  isThread: boolean
  threadTweets?: string[]
  createdAt: Date
}

// Posted Tweet Interface (for demo)
interface PostedTweet {
  id: string
  content: string
  posted_at: string
  likes: number
  retweets: number
  replies: number
  impressions: number
}

type NavScreen = 'dashboard' | 'queue' | 'analytics' | 'settings'

// Sidebar Component
function Sidebar({ currentScreen, onNavigate }: { currentScreen: NavScreen; onNavigate: (screen: NavScreen) => void }) {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-500" />
          DevTweet AI
        </h1>
        <p className="text-sm text-gray-400 mt-1">AI-Powered Twitter Assistant</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            currentScreen === 'dashboard'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:bg-gray-800'
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          Dashboard
        </button>

        <button
          onClick={() => onNavigate('queue')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            currentScreen === 'queue'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:bg-gray-800'
          }`}
        >
          <FileText className="w-5 h-5" />
          Review Queue
        </button>

        <button
          onClick={() => onNavigate('analytics')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            currentScreen === 'analytics'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:bg-gray-800'
          }`}
        >
          <BarChart className="w-5 h-5" />
          Analytics
        </button>

        <button
          onClick={() => onNavigate('settings')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            currentScreen === 'settings'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:bg-gray-800'
          }`}
        >
          <Settings className="w-5 h-5" />
          Settings
        </button>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-500">
          Powered by AI Agents
        </div>
      </div>
    </div>
  )
}

// Header Component
function Header() {
  return (
    <header className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">Content Dashboard</h2>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="text-gray-300 border-gray-700">
          AI-Powered
        </Badge>
      </div>
    </header>
  )
}

// Dashboard Screen
function DashboardScreen({
  drafts,
  onGenerateTweets,
  isGenerating
}: {
  drafts: DraftTweet[]
  onGenerateTweets: () => void
  isGenerating: boolean
}) {
  // Mock recent posts for demo
  const recentPosts: PostedTweet[] = [
    {
      id: '1',
      content: 'Just shipped a new feature using React 19 Server Components! The performance improvements are incredible.',
      posted_at: '2 hours ago',
      likes: 127,
      retweets: 34,
      replies: 12,
      impressions: 2453
    },
    {
      id: '2',
      content: 'Building with AI-powered tools has transformed my development workflow. Here are my top 3 productivity hacks...',
      posted_at: '5 hours ago',
      likes: 89,
      retweets: 21,
      replies: 8,
      impressions: 1876
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Quick Stats Bar */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Drafts Ready</p>
                <p className="text-2xl font-bold text-white">{drafts.length}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Today's Engagement</p>
                <p className="text-2xl font-bold text-white">342</p>
              </div>
              <Heart className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Impressions</p>
                <p className="text-2xl font-bold text-white">4.3K</p>
              </div>
              <Eye className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">New Followers</p>
                <p className="text-2xl font-bold text-white">+28</p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Draft Queue Card */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span>Draft Queue</span>
              <Badge variant="secondary" className="bg-blue-600 text-white">
                {drafts.length} drafts
              </Badge>
            </CardTitle>
            <CardDescription className="text-gray-400">
              AI-generated tweet drafts ready for review
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {drafts.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400 mb-4">No drafts yet</p>
                <Button
                  onClick={onGenerateTweets}
                  disabled={isGenerating}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Generate Tweets
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <>
                <ScrollArea className="h-64">
                  {drafts.slice(0, 3).map((draft) => (
                    <div key={draft.id} className="mb-3 p-3 bg-gray-900 rounded-lg border border-gray-700">
                      <p className="text-sm text-gray-300 line-clamp-2">{draft.content}</p>
                      <div className="flex gap-2 mt-2">
                        {draft.hashtags.slice(0, 3).map((tag, i) => (
                          <Badge key={i} variant="outline" className="text-xs text-blue-400 border-blue-600">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </ScrollArea>
                <Button
                  onClick={onGenerateTweets}
                  disabled={isGenerating}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating More...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Generate More Tweets
                    </>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Recent Posts Card */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Recent Posts</CardTitle>
            <CardDescription className="text-gray-400">
              Your latest published tweets
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <div className="space-y-4">
                {recentPosts.map((post) => (
                  <div key={post.id} className="p-4 bg-gray-900 rounded-lg border border-gray-700">
                    <p className="text-sm text-gray-300 mb-3">{post.content}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {post.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <Repeat className="w-3 h-3" />
                        {post.retweets}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" />
                        {post.replies}
                      </span>
                      <span className="ml-auto">{post.posted_at}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Review Queue Screen
function ReviewQueueScreen({
  drafts,
  onEditDraft,
  onDeleteDraft,
  onPostTweet,
  isPosting
}: {
  drafts: DraftTweet[]
  onEditDraft: (id: string, content: string) => void
  onDeleteDraft: (id: string) => void
  onPostTweet: (draft: DraftTweet) => void
  isPosting: boolean
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (drafts.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No drafts in queue</h3>
            <p className="text-gray-400">Generate some tweets to get started</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Review Queue</h2>
          <p className="text-gray-400 mt-1">{drafts.length} draft{drafts.length !== 1 ? 's' : ''} ready for review</p>
        </div>
      </div>

      <div className="space-y-4">
        {drafts.map((draft) => {
          const isExpanded = expandedId === draft.id
          const charCount = draft.content.length
          const isOverLimit = charCount > 280

          return (
            <Card key={draft.id} className="bg-gray-800 border-gray-700">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-white text-base flex items-center gap-2">
                      {draft.isThread ? (
                        <Badge variant="secondary" className="bg-purple-600 text-white text-xs">
                          Thread ({draft.threadTweets?.length || 0} tweets)
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-blue-600 text-white text-xs">
                          Single Tweet
                        </Badge>
                      )}
                      <span className={`text-xs ${isOverLimit ? 'text-red-500' : 'text-gray-400'}`}>
                        {charCount}/280
                      </span>
                    </CardTitle>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedId(isExpanded ? null : draft.id)}
                    className="text-gray-400 hover:text-white"
                  >
                    {isExpanded ? 'Collapse' : 'Expand'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={draft.content}
                  onChange={(e) => onEditDraft(draft.id, e.target.value)}
                  className={`min-h-24 bg-gray-900 border-gray-700 text-gray-200 resize-none ${
                    isOverLimit ? 'border-red-500' : ''
                  }`}
                  placeholder="Edit your tweet..."
                />

                {draft.isThread && draft.threadTweets && isExpanded && (
                  <div className="space-y-2 pl-4 border-l-2 border-gray-700">
                    {draft.threadTweets.map((tweet, idx) => (
                      <div key={idx} className="p-3 bg-gray-900 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">Thread {idx + 2}</div>
                        <p className="text-sm text-gray-300">{tweet}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {draft.hashtags.map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="text-blue-400 border-blue-600">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <Separator className="bg-gray-700" />

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => onPostTweet(draft)}
                    disabled={isPosting || isOverLimit}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isPosting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Post Now
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => onDeleteDraft(draft.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-950/20 ml-auto"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

// Analytics Screen
function AnalyticsScreen({
  analytics,
  onRefreshAnalytics,
  isRefreshing
}: {
  analytics: AnalyticsResult | null
  onRefreshAnalytics: () => void
  isRefreshing: boolean
}) {
  const engagement = analytics?.engagement_summary || {
    total_likes: 0,
    total_retweets: 0,
    total_replies: 0,
    average_engagement_rate: 0
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Analytics</h2>
          <p className="text-gray-400 mt-1">
            {analytics ? `${analytics.total_tweets_analyzed} tweets analyzed` : 'No data available'}
          </p>
        </div>
        <Button
          onClick={onRefreshAnalytics}
          disabled={isRefreshing}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isRefreshing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Refreshing...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Analytics
            </>
          )}
        </Button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Likes</p>
                <p className="text-2xl font-bold text-white">{engagement.total_likes.toLocaleString()}</p>
              </div>
              <Heart className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Retweets</p>
                <p className="text-2xl font-bold text-white">{engagement.total_retweets.toLocaleString()}</p>
              </div>
              <Repeat className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Replies</p>
                <p className="text-2xl font-bold text-white">{engagement.total_replies.toLocaleString()}</p>
              </div>
              <MessageCircle className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Avg. Engagement</p>
                <p className="text-2xl font-bold text-white">
                  {(engagement.average_engagement_rate * 100).toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Performing Tweets */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Top Performing Tweets</CardTitle>
            <CardDescription className="text-gray-400">
              Your best content based on engagement
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics?.top_performing_tweets && analytics.top_performing_tweets.length > 0 ? (
              <ScrollArea className="h-80">
                <div className="space-y-3">
                  {analytics.top_performing_tweets.map((tweet, idx) => (
                    <div key={idx} className="p-3 bg-gray-900 rounded-lg border border-gray-700">
                      <p className="text-sm text-gray-300 mb-2">{tweet.tweet_text}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {tweet.likes}
                        </span>
                        <span className="flex items-center gap-1">
                          <Repeat className="w-3 h-3" />
                          {tweet.retweets}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {tweet.replies}
                        </span>
                        <Badge variant="secondary" className="ml-auto bg-green-600 text-white text-xs">
                          {(tweet.engagement_rate * 100).toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <TrendingUp className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p>No tweet performance data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Insights Panel */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              AI Insights & Recommendations
            </CardTitle>
            <CardDescription className="text-gray-400">
              Personalized tips to boost your engagement
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <div className="space-y-4">
                {/* Content Insights */}
                {analytics?.content_insights && analytics.content_insights.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Content Insights</h4>
                    <div className="space-y-2">
                      {analytics.content_insights.map((insight, idx) => (
                        <div key={idx} className="p-3 bg-gray-900 rounded-lg border-l-2 border-blue-500">
                          <p className="text-sm text-gray-300">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {analytics?.recommendations && analytics.recommendations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Recommendations</h4>
                    <div className="space-y-2">
                      {analytics.recommendations.map((rec, idx) => (
                        <div key={idx} className="p-3 bg-gray-900 rounded-lg border-l-2 border-green-500">
                          <p className="text-sm text-gray-300">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Best Posting Times */}
                {analytics?.best_posting_times && analytics.best_posting_times.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Best Posting Times</h4>
                    <div className="flex flex-wrap gap-2">
                      {analytics.best_posting_times.map((time, idx) => (
                        <Badge key={idx} variant="outline" className="text-purple-400 border-purple-600">
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hashtag Performance */}
                {analytics?.hashtag_performance && analytics.hashtag_performance.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Top Hashtags</h4>
                    <div className="space-y-2">
                      {analytics.hashtag_performance.map((hashtagData, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-900 rounded">
                          <span className="text-sm text-blue-400">{hashtagData.hashtag}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-gray-500">{hashtagData.usage_count} uses</span>
                            <Badge variant="secondary" className="bg-blue-600 text-white text-xs">
                              {hashtagData.average_engagement.toFixed(1)} avg
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!analytics && (
                  <div className="text-center py-8 text-gray-400">
                    <Sparkles className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p>Click Refresh Analytics to get AI-powered insights</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Settings Screen
function SettingsScreen() {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-6">Settings</h2>
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Twitter Account</CardTitle>
          <CardDescription className="text-gray-400">
            Manage your connected Twitter account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-gray-900 rounded-lg border border-gray-700">
              <p className="text-sm text-gray-300">
                Twitter integration is managed through the agent configuration.
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Ensure your Twitter API credentials are properly configured in the agent settings.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Main Home Component
export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<NavScreen>('dashboard')
  const [drafts, setDrafts] = useState<DraftTweet[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsResult | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPosting, setIsPosting] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Generate Tweets Handler
  const handleGenerateTweets = async () => {
    setIsGenerating(true)
    try {
      const result = await callAIAgent(
        "Generate 3 tweet ideas about the latest developments in AI, React, and web development",
        CONTENT_GENERATOR_AGENT_ID
      )

      if (result.success && result.response.status === 'success') {
        const data = result.response.result as ContentGeneratorResult

        // Create draft from main tweet
        const mainDraft: DraftTweet = {
          id: Date.now().toString(),
          content: data.tweet_content,
          hashtags: data.hashtags,
          isThread: data.thread_tweets.length > 0,
          threadTweets: data.thread_tweets,
          createdAt: new Date()
        }

        // Create drafts from thread tweets
        const threadDrafts: DraftTweet[] = data.thread_tweets.map((tweet, idx) => ({
          id: `${Date.now()}-${idx}`,
          content: tweet,
          hashtags: data.hashtags,
          isThread: false,
          createdAt: new Date()
        }))

        setDrafts(prev => [...prev, mainDraft, ...threadDrafts])
        setCurrentScreen('queue')
      }
    } catch (error) {
      console.error('Error generating tweets:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  // Edit Draft Handler
  const handleEditDraft = (id: string, content: string) => {
    setDrafts(prev => prev.map(draft =>
      draft.id === id ? { ...draft, content } : draft
    ))
  }

  // Delete Draft Handler
  const handleDeleteDraft = (id: string) => {
    setDrafts(prev => prev.filter(draft => draft.id !== id))
  }

  // Post Tweet Handler
  const handlePostTweet = async (draft: DraftTweet) => {
    setIsPosting(true)
    try {
      const message = draft.isThread && draft.threadTweets
        ? `Post this thread: ${draft.content} | Thread tweets: ${draft.threadTweets.join(' | ')}`
        : `Post this tweet: ${draft.content}`

      const result = await callAIAgent(message, TWEET_PUBLISHER_AGENT_ID)

      if (result.success) {
        const data = result.response.result as TweetPublisherResult

        if (data.posted) {
          // Remove from drafts on successful post
          setDrafts(prev => prev.filter(d => d.id !== draft.id))
          alert(`Tweet posted successfully! ${data.confirmation_message}`)
        } else {
          alert(`Failed to post: ${data.confirmation_message}`)
        }
      }
    } catch (error) {
      console.error('Error posting tweet:', error)
      alert('Error posting tweet. Please try again.')
    } finally {
      setIsPosting(false)
    }
  }

  // Refresh Analytics Handler
  const handleRefreshAnalytics = async () => {
    setIsRefreshing(true)
    try {
      const result = await callAIAgent(
        "Show me analytics for my recent tweets and provide insights on what content performs best",
        ANALYTICS_AGENT_ID
      )

      if (result.success) {
        const data = result.response.result as AnalyticsResult
        setAnalytics(data)
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="flex h-screen bg-gray-950">
      <Sidebar currentScreen={currentScreen} onNavigate={setCurrentScreen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto bg-gray-950">
          {currentScreen === 'dashboard' && (
            <DashboardScreen
              drafts={drafts}
              onGenerateTweets={handleGenerateTweets}
              isGenerating={isGenerating}
            />
          )}

          {currentScreen === 'queue' && (
            <ReviewQueueScreen
              drafts={drafts}
              onEditDraft={handleEditDraft}
              onDeleteDraft={handleDeleteDraft}
              onPostTweet={handlePostTweet}
              isPosting={isPosting}
            />
          )}

          {currentScreen === 'analytics' && (
            <AnalyticsScreen
              analytics={analytics}
              onRefreshAnalytics={handleRefreshAnalytics}
              isRefreshing={isRefreshing}
            />
          )}

          {currentScreen === 'settings' && <SettingsScreen />}
        </main>
      </div>
    </div>
  )
}
