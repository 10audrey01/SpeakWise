# SOFTENG 761 Pronunciation Mobile App 

👋 Kia ora! We are Project Team 3 and we're building a fun virtual speech therapy mobile app to help people with speech impairments by delivering instant, friendly feedback on voice recordings!

### Team Members

| Name                      | GitHub Username | Role         |
| ------------------------- | --------------- | ------------ |
| **Aarushi Parasrampuria** | `aaruship1`     | Scrum Master |
| **Cameron Dean**          | `Cameron-Dean`  | Developer    |
| **Jenny Wang**            | `jwan404`       | Developer    |
| **Audrey You**            | `10audrey01`    | Developer    |
| **Venxia Niu**            | `vniu740`       | Developer    |
| **Ming Huang**            | `minghan36`     | Developer    |
| **Wesley Key**            | `wesleyk3y`     | Developer    |
| **Charlie Pellett**       | `CharlieBTP`    | Developer    |

## Project Overview - SpeakWise
<img width="100" height="100" alt="app icon" src="https://github.com/user-attachments/assets/5a46df62-a29b-4a21-9544-d54680382baa" />

SpeakWise is an accessible and inclusive mobile therapy application designed to assist individuals with dysarthria in improving their english speech clarity and speaking confidence without any distractions. The app allows users to practice from a list of pre-approved prompts and receive instant, targeted feedback based on their pronounciation. User's are also able to track their progress through graphical representations of their performance over time.

### Key Features

- **Speech Analysis**: All recorded speech is sent to an external speech analysis API backed by research.
- **Speech Feedback**: Displays targeted feedback about specific phenomes and issues in a user-friendly view.
- **Prompt Categories**: User's can select from a set of prompt categories, allowing practice with specific themes.
- **Application Tutorial**: Easy to understand set of screens that guides the user on how to use the application.
- **Analytics**: Graphical view of the user's average performance over a chosen period.
- **History**: Display's the specific feedback for chosen recordings in the past seven days.
- **Adjustable Font Sizes**: Font sizes adjust with the user's device settings.
- **Google Sign-In**: Authenticates and creates a SpeakWise account using a user provided google account.

## Technologies Used

### Core Technologies

- **Frontend**: Expo, React Native, Nativewind
- **Backend**: Python, FastAPI
- **Database**: Firestore
- **Authentication**: Firebase
- **Testing**: Jest, React Native Testing Library

### Additional Tools and Libraries Used
- [**Gifted Charts**](https://gifted-charts.web.app/): For graphical view of user performance.
- [**Gluestack UI**](https://gluestack.io/): Component library for UI design.

## File Structure

### Frontend

#### View
- **`app/`**: Contains pages and navigation structure for the mobile application.
- **`components/`**: Reusable UI components for the application.
  - **`ui/`**: Additional UI component library elements.
  - **`__tests__/`**: Unit tests for components.

#### View Model
- **`contexts/`**: React Context providers for global state management.
  - **`AuthContext.tsx`**: Authentication state and user management.
- **`hooks/`**: Custom React hooks for reusable logic.
  - **`__tests__/`**: Tests for custom hooks.
- **`utils/`**: Utility functions and helper methods.
  - **`__tests__/`**: Utility function tests.


#### Model
- **`services/`**: API and external service integrations.
- **`types/`**: TypeScript type definitions and interfaces.

#### Other
- **`config/`**: Firebase configuration file.
  - **`firebaseConfig.ts`**: Firebase initialization and setup.
- **`constants/`**: Application constants.
  - **`Colors.ts`**: Color palette definitions.
- **`assets/`**: Static resources.
- **`plugins/`**: Custom Expo plugins.


### Backend

- **`app.py`**: Main FastAPI application server with API endpoints.
- **`processing.py`**: Speech processing and analysis logic.
- **`index.html`**: API documentation landing page.

## Getting Started

Follow these steps to set up and run the project locally:

### Prerequisites

Ensure you have the following installed on your system:

- Node.js (v18 or later)
- npm
- Android or IOS emulator
- Python (v3.8 or later)
- pip
- Git LFS

### Installation

1. Ensure Git LFS is activated:

   ```
   git lfs install
   ```

   NB: check the [Installing Git LFS](#installing-git-lfs) section if this does not work.

1. Clone the repository:

   ```bash
   git clone https://github.com/SOFTENG761/project-project-team-3.git
   cd project-project-team-3
   ```

2. Install dependencies for both the client and server:

   ```bash
   cd backend
   pip install "fastapi[all]"
   cd ../frontend
   npm install
   ```

3. Set up environment variables and secrets:

   Insert secret files provided by the development team in the `frontend` directory (these should be sent to you seperately)

### Running the Application Locally

1. Start the mock analysis API backend:

   ```bash
   cd backend
   ```
   Windows
   ```bash
   python -m uvicorn app:app --host 0.0.0.0 --reload
   ```
   iOS
   ```bash
   uvicorn app:app --host 0.0.0.0 --reload
   ```
   
2. Start emulator

3. Start the frontend:

   ```bash
   cd frontend
   ```

  1. Prebuild the app:
     ```bash
     npx expo prebuild --clean
     ```
     If at any point in the future you'd like to prebuild for a specific platform use the the relevant command:

     ```bash
     npx expo prebuild --clean --platform android
     ```
  
     ```bash
     npx expo prebuild --clean --platform ios
     ```
  2. Build the native app(s):
     - For Android:

       ```
       npx expo run:android
       ```
  
       You may need to set your ANDROID_HOME environment variable for this. Or, you can add a file named `local.properties` to the `./android` directory with the contents similar to:
  
       ```
       sdk.dir=/Users/{user}/Library/Android/sdk
       ```
  
       However, this file is deleted every time you prebuild for all platforms or for Android. Run `npx expo run:android` again once you have followed either of these solutions.
  
     - For iOS you can stop the server and run:
  
       ```
       npx expo run:ios
       ```

### Logging In 
Simply login using an existing google account.


### Running Tests

To run the tests with code coverage for the project:

Frontend tests:

   ```bash
   cd frontend
   npm test -- --coverage
   ```

## Additional Notes

### Mock Analysis API
Note that the mock analysis API in the `backend` folder provided by the PO is designed to trigger issues for particular words. For the best demonstration of SpeakWise and a higher chance to recieve issues in the analysed feedback, select the `Tongue Twisters` category.

### Installing Git LFS

Git LFS allows large files to be stored in GitHub by only storing metadata linking to the actual file.

On Windows, the Git LFS executable is generally downloaded with git so running the command `git lfs install` should work.

On macOS, this needs to be downloaded separately:

```
brew install git-lfs
```

Then run: 

```
git lfs install
```

If the repo was cloned before running `git lfs install`, run:

```
git lfs pull
```
