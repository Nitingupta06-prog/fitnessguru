# FitnessGuru AI - UML Class Diagram

```mermaid
classDiagram
    %% =====================================
    %% DOMAIN MODELS (Database Schemas)
    %% =====================================
    
    class User {
        -ObjectId _id
        -String name
        -String email
        -String image?
        -String clerkId
        -Date createdAt
        -Date updatedAt
        +create() User
        +findByClerkId(clerkId: String) User
        +update(data: Object) User
    }

    class Plan {
        -ObjectId _id
        -String userId
        -String name
        -WorkoutPlan workoutPlan
        -DietPlan dietPlan
        -Boolean isActive
        -Date createdAt
        -Date updatedAt
        +create(planData: Object) Plan
        +findByUserId(userId: String) Plan[]
        +findActivePlan(userId: String) Plan
        +deactivateAll(userId: String) void
    }

    class WorkoutPlan {
        -String[] schedule
        -Exercise[] exercises
        +validateStructure() Boolean
    }

    class Exercise {
        -String day
        -Routine[] routines
    }

    class Routine {
        -String name
        -Number sets
        -Number reps
        -String duration?
        -String description?
        -String[] exercises?
    }

    class DietPlan {
        -Number dailyCalories
        -DailyNutrients dailyNutrients
        -Meal[] meals
        +validateStructure() Boolean
    }

    class DailyNutrients {
        -Number protein
        -Number carbs
        -Number fats
        -Number fiber
    }

    class Meal {
        -String name
        -String[] foods
    }

    %% =====================================
    %% API LAYER (Next.js API Routes)
    %% =====================================

    class GenerateProgramAPI {
        <<API Route>>
        +POST(request: NextRequest) NextResponse
        -extractUserData(responses: String[]) Object
        -generateWorkoutPlan(userData: Object) WorkoutPlan
        -generateDietPlan(userData: Object) DietPlan
        -validateWorkoutPlan(plan: Object) WorkoutPlan
        -validateDietPlan(plan: Object) DietPlan
        -getDefaultFitnessPlan() Object
        -extractDataFromText(text: String) Object
    }

    class PlansAPI {
        <<API Route>>
        +GET(request: NextRequest) NextResponse
        +POST(request: NextRequest) NextResponse
        +PUT(request: NextRequest) NextResponse
        +DELETE(request: NextRequest) NextResponse
    }

    class UsersAPI {
        <<API Route>>
        +GET(request: NextRequest) NextResponse
        +POST(request: NextRequest) NextResponse
        +PUT(request: NextRequest) NextResponse
    }

    class ChatAPI {
        <<API Route>>
        +POST(request: NextRequest) NextResponse
        -processAIResponse(messages: Message[]) String
    }

    %% =====================================
    %% BUSINESS LOGIC & SERVICES
    %% =====================================

    class AIService {
        <<Service>>
        -GoogleGenerativeAI genAI
        -String apiKey
        +generateWorkoutPlan(userData: Object) WorkoutPlan
        +generateDietPlan(userData: Object) DietPlan
        +extractUserInfo(conversation: String) Object
        +handleServiceFailure() Object
        -switchToFallbackModel() void
    }

    class DatabaseService {
        <<Service>>
        -mongoose connection
        +connectToDatabase() Promise~Connection~
        +handleConnectionTimeout() void
        +createUser(userData: Object) User
        +createPlan(planData: Object) Plan
        +findUserPlans(userId: String) Plan[]
    }

    %% =====================================
    %% REACT COMPONENTS (UI Layer)
    %% =====================================

    class ProfilePage {
        <<React Component>>
        -user: User
        -plans: Plan[]
        -currentPlan: Plan
        -loading: Boolean
        +useUser() User
        +useApiQuery() Object
        +render() JSX.Element
        +handleTabChange(tab: String) void
    }

    class GenerateProgramPage {
        <<React Component>>
        -messages: Message[]
        -inputMessage: String
        -isLoading: Boolean
        -chatStarted: Boolean
        -programGenerated: Boolean
        +useState() Object
        +useUser() User
        +useRouter() Router
        +startChat() void
        +sendMessage() void
        +handleGenerateProgram() void
        +render() JSX.Element
    }

    class ProfileHeader {
        <<React Component>>
        -user: User
        -currentPlan: Plan
        +render() JSX.Element
        +displayUserStats() JSX.Element
    }

    class UserPrograms {
        <<React Component>>
        -programs: Program[]
        +render() JSX.Element
        +displayProgramGallery() JSX.Element
    }

    class NoFitnessPlan {
        <<React Component>>
        +render() JSX.Element
        +displayEmptyState() JSX.Element
    }

    class TerminalOverlay {
        <<React Component>>
        +render() JSX.Element
        +displayWorkoutPreview() JSX.Element
    }

    %% =====================================
    %% UI COMPONENTS (Reusable)
    %% =====================================

    class Button {
        <<UI Component>>
        -variant: String
        -size: String
        -className: String
        -asChild: Boolean
        +render() JSX.Element
    }

    class Card {
        <<UI Component>>
        +render() JSX.Element
    }

    class CardHeader {
        <<UI Component>>
        +render() JSX.Element
    }

    class CardContent {
        <<UI Component>>
        +render() JSX.Element
    }

    class CardFooter {
        <<UI Component>>
        +render() JSX.Element
    }

    class Tabs {
        <<UI Component>>
        +render() JSX.Element
    }

    class TabsList {
        <<UI Component>>
        +render() JSX.Element
    }

    class TabsTrigger {
        <<UI Component>>
        +render() JSX.Element
    }

    class TabsContent {
        <<UI Component>>
        +render() JSX.Element
    }

    class Accordion {
        <<UI Component>>
        +render() JSX.Element
    }

    class AccordionItem {
        <<UI Component>>
        +render() JSX.Element
    }

    class AccordionTrigger {
        <<UI Component>>
        +render() JSX.Element
    }

    class AccordionContent {
        <<UI Component>>
        +render() JSX.Element
    }

    %% =====================================
    %% HOOKS & UTILITIES
    %% =====================================

    class useApiQuery {
        <<Custom Hook>>
        -data: T
        -loading: Boolean
        -error: String
        +fetchData() Promise~T~
        +handleTimeout() void
        +handleError(error: Error) void
    }

    class useApiMutation {
        <<Custom Hook>>
        -loading: Boolean
        -error: String
        +mutate(data: Object) Promise~T~
        +handleError(error: Error) void
    }

    class MongoDBConnection {
        <<Utility>>
        -cached: MongooseCache
        +connectToDatabase() Promise~Connection~
        +handleConnectionTimeout() void
    }

    class Utils {
        <<Utility>>
        +cn(...classes: String[]) String
        +validateData(data: Object) Boolean
    }

    %% =====================================
    %% INTERFACES & TYPES
    %% =====================================

    class Message {
        <<Interface>>
        +role: 'user' | 'assistant'
        +content: String
    }

    class MongooseCache {
        <<Interface>>
        +conn: typeof mongoose
        +promise: Promise~mongoose~
    }

    %% =====================================
    %% EXTERNAL SERVICES
    %% =====================================

    class ClerkAuth {
        <<External Service>>
        +useUser() User
        +authenticate() Boolean
        +getUserData() User
    }

    class GoogleGeminiAI {
        <<External Service>>
        +generateContent(prompt: String) AIResponse
        +handleServiceOverload() Error
    }

    class MongoDB {
        <<External Database>>
        +connect() Connection
        +query() Result
        +insert() Result
        +update() Result
        +delete() Result
    }

    %% =====================================
    %% RELATIONSHIPS
    %% =====================================

    %% Domain Model Relationships
    User ||--o{ Plan : "has many"
    Plan ||--|| WorkoutPlan : "contains"
    Plan ||--|| DietPlan : "contains"
    WorkoutPlan ||--o{ Exercise : "contains"
    Exercise ||--o{ Routine : "contains"
    DietPlan ||--|| DailyNutrients : "contains"
    DietPlan ||--o{ Meal : "contains"

    %% API Dependencies
    GenerateProgramAPI --> Plan : "creates"
    GenerateProgramAPI --> AIService : "uses"
    GenerateProgramAPI --> DatabaseService : "uses"
    PlansAPI --> Plan : "manages"
    UsersAPI --> User : "manages"
    ChatAPI --> AIService : "uses"

    %% Service Dependencies
    AIService --> GoogleGeminiAI : "integrates"
    DatabaseService --> MongoDB : "connects to"
    DatabaseService --> MongoDBConnection : "uses"

    %% Component Dependencies
    ProfilePage --> useApiQuery : "uses"
    ProfilePage --> ClerkAuth : "uses"
    ProfilePage --> ProfileHeader : "renders"
    ProfilePage --> Tabs : "uses"
    ProfilePage --> Card : "uses"

    GenerateProgramPage --> useApiQuery : "uses"
    GenerateProgramPage --> ClerkAuth : "uses"
    GenerateProgramPage --> Button : "uses"
    GenerateProgramPage --> Card : "uses"

    UserPrograms --> Card : "uses"
    UserPrograms --> Button : "uses"

    %% Hook Dependencies
    useApiQuery --> Utils : "uses"
    useApiMutation --> Utils : "uses"

    %% UI Component Relationships
    Card --> CardHeader : "contains"
    Card --> CardContent : "contains" 
    Card --> CardFooter : "contains"
    Tabs --> TabsList : "contains"
    Tabs --> TabsContent : "contains"
    TabsList --> TabsTrigger : "contains"
    Accordion --> AccordionItem : "contains"
    AccordionItem --> AccordionTrigger : "contains"
    AccordionItem --> AccordionContent : "contains"

    %% External Service Relationships
    ProfilePage --> ClerkAuth : "authenticates with"
    GenerateProgramPage --> ClerkAuth : "authenticates with"
    AIService --> GoogleGeminiAI : "generates content with"
    DatabaseService --> MongoDB : "persists data to"
```

## Architecture Overview

### 🏗️ **Layered Architecture**

1. **Presentation Layer**: React components and UI elements
2. **API Layer**: Next.js API routes handling HTTP requests
3. **Business Logic Layer**: Services for AI and database operations
4. **Data Access Layer**: MongoDB models and database connection
5. **External Services**: Clerk Auth, Google Gemini AI, MongoDB Atlas

### 🔗 **Key Design Patterns**

- **Repository Pattern**: Database models with CRUD operations
- **Service Layer Pattern**: AIService and DatabaseService for business logic
- **Hook Pattern**: Custom React hooks for data fetching
- **Component Composition**: Reusable UI components
- **API Route Pattern**: RESTful endpoints for client-server communication

### 📊 **Data Flow**

1. User interacts with React components
2. Components use custom hooks to call API routes
3. API routes utilize services for business logic
4. Services interact with external APIs and database
5. Data flows back through the layers to update UI

This UML diagram represents the complete architecture of your FitnessGuru AI application! 🚀