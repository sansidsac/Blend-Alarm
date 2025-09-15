# 🚨 Blend-Alarm

**Wake up together or face the consequences!**

Blend-Alarm is a revolutionary social accountability alarm app that ensures you and your group wake up on time through fun, interactive punishment challenges. No more oversleeping when your friends, family, or roommates are counting on you!

![Blend-Alarm Demo](https://img.shields.io/badge/Platform-React%20Native-blue)
![Expo](https://img.shields.io/badge/Built%20with-Expo-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)

## 🌟 Features

### 🎯 Core Concept
- **Group Accountability**: Create groups with friends, family, or roommates
- **Collective Responsibility**: Everyone must wake up or the group faces consequences
- **Real-time Coordination**: Live status updates when alarms go off
- **Social Pressure**: Nobody wants to let the team down!

### ⚡ Punishment System
When someone oversleeps, they must complete one of four interactive challenges:

#### 📝 **Essay Writing Challenge**
- Type a coherent 100+ character essay about your morning routine
- Encourages reflection on sleep habits
- Tests cognitive function when groggy

#### 🧩 **Memory Puzzle**
- Memorize and reproduce increasingly complex color sequences
- Starts easy but gets progressively harder
- Perfect brain exercise to wake up your mind

#### 🔢 **Math Problems**
- Solve arithmetic problems to prove you're mentally alert
- Multiple difficulty levels
- Mental exercises to jumpstart your brain

#### 🎤 **Voice Challenge**
- Record yourself clearly saying tongue twisters
- Speech clarity indicates true alertness level
- Fun social element when shared with the group

### 🎨 Beautiful UI/UX
- **Modern Design**: Glass-morphism effects and gradient backgrounds
- **Smooth Animations**: Pulsing alarms, rotating elements, and micro-interactions
- **Intuitive Interface**: Clean Material Design with excellent visual hierarchy
- **Accessibility**: Screen reader support and high contrast options

### 📱 Smart Features
- **Real-time Group Status**: See who's awake and who's still sleeping
- **Progress Tracking**: Monitor completion of punishment tasks
- **Achievement System**: Rewards for consistency and group performance
- **AI Adaptation**: Difficulty adjusts based on user patterns (simulated)

## 🛠️ Technology Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API with useReducer
- **UI Libraries**: 
  - Expo Linear Gradient
  - Expo Vector Icons
  - React Native Paper
- **Storage**: AsyncStorage for local persistence
- **Animations**: React Native Animated API
- **Audio/Vibration**: Expo AV and React Native Vibration

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Expo CLI** (install globally)
- **Expo Go app** on your mobile device (for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/sansidsac/Blend-Alarm.git
   cd Blend-Alarm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your device**
   - **Mobile**: Scan the QR code with Expo Go app
   - **Web**: Press `w` to open in browser
   - **Android Emulator**: Press `a` 
   - **iOS Simulator**: Press `i`

### Project Structure

```
Blend-Alarm/
├── app/                          # App screens (Expo Router)
│   ├── (tabs)/                   # Tab navigation screens
│   │   ├── index.tsx            # Home dashboard
│   │   ├── groups.tsx           # Group management
│   │   ├── alarms.tsx           # Alarm settings
│   │   └── profile.tsx          # User profile
│   ├── auth/                    # Authentication screens
│   │   ├── login.tsx           # Login screen
│   │   └── signup.tsx          # Registration screen
│   ├── punishment/              # Punishment challenge modules
│   │   ├── index.tsx           # Punishment selection
│   │   ├── typing.tsx          # Essay writing challenge
│   │   ├── memory.tsx          # Memory puzzle game
│   │   ├── math.tsx            # Math problem solver
│   │   └── voice.tsx           # Voice recording challenge
│   ├── alarm-ringing.tsx        # Active alarm screen
│   ├── _layout.tsx             # Root layout
│   └── index.tsx               # Entry point
├── components/                  # Reusable UI components
│   ├── Button.tsx              # Custom button component
│   ├── Card.tsx                # Card container component
│   └── UserAvatar.tsx          # User avatar display
├── context/                     # State management
│   └── AppContext.tsx          # Global app state
├── constants/                   # App constants
│   └── theme.ts                # Design system (colors, spacing, etc.)
├── types/                       # TypeScript type definitions
│   └── index.ts                # Global type definitions
└── assets/                      # Static assets (images, icons)
```

## 🎮 How to Use

### Setting Up Your First Group Alarm

1. **Create Account**: Sign up with email and password
2. **Create/Join Group**: 
   - Create a new group and share the invite code
   - Or join an existing group with a code
3. **Set Group Alarm**: Schedule when everyone needs to wake up
4. **Wait for Alarm**: App will notify all group members simultaneously

### When the Alarm Goes Off

1. **Respond Quickly**: You have 60 seconds to respond "I'm Awake!"
2. **Group Coordination**: Watch real-time status of all group members
3. **Success**: If everyone responds, celebration! 🎉
4. **Failure**: If someone doesn't respond, they choose a punishment challenge

### Completing Punishment Challenges

1. **Choose Your Challenge**: Select from 4 different punishment types
2. **Complete the Task**: Follow instructions to complete your chosen challenge
3. **Prove You're Awake**: Successfully finish to regain your freedom
4. **Learn & Improve**: Reflect on your sleep habits and do better tomorrow

## 🎯 Demo Mode

The app includes a comprehensive demo mode that simulates:
- **Mock Authentication**: Login/signup without real backend
- **Simulated Groups**: Fake group members with random responses
- **Real-time Updates**: Animated status changes and notifications
- **All Punishment Modules**: Fully functional challenge system

To test the demo:
1. Open the app and create an account
2. Navigate to the Home tab
3. Tap "🚨 Simulate Group Alarm!" button
4. Experience the full alarm flow

## 🔮 Future Enhancements

### Planned Features
- **Real Backend Integration**: Firebase or AWS for production deployment
- **Push Notifications**: Native alarm notifications
- **Wearable Support**: Apple Watch and Android Wear integration
- **Advanced Analytics**: Sleep pattern insights and recommendations
- **Social Features**: Group chat, leaderboards, and achievement sharing
- **AI Adaptation**: Smart difficulty adjustment based on user performance
- **Premium Features**: Custom punishment types and advanced group management

### Technical Improvements
- **Offline Support**: Local-first architecture with sync
- **Performance Optimization**: Code splitting and lazy loading
- **Testing**: Comprehensive unit and integration tests
- **CI/CD Pipeline**: Automated testing and deployment
- **Accessibility**: Full WCAG compliance

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Commit with descriptive messages**
   ```bash
   git commit -m "Add amazing new feature"
   ```
5. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Open a Pull Request**

### Development Guidelines
- **Code Style**: Follow TypeScript and React Native best practices
- **Commit Messages**: Use conventional commit format
- **Testing**: Add tests for new features
- **Documentation**: Update README and inline docs

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Expo Team**: For the amazing development platform
- **React Native Community**: For the robust ecosystem
- **Design Inspiration**: Modern mobile app design patterns
- **Contributors**: Thanks to all who help improve Blend-Alarm

## 📞 Support

Having issues? We're here to help!

- **Documentation**: Check this README and inline code comments
- **Issues**: Report bugs on [GitHub Issues](https://github.com/sansidsac/Blend-Alarm/issues)
- **Discussions**: Join conversations in [GitHub Discussions](https://github.com/sansidsac/Blend-Alarm/discussions)
- **Email**: Contact us at support@blend-alarm.com

## 🌟 Show Your Support

If you find Blend-Alarm useful, please:
- ⭐ Star this repository
- 🍴 Fork it for your own experiments
- 📢 Share it with friends who need accountability
- 🐛 Report bugs and suggest features
- 💝 Contribute code or documentation

---

**Made with ❤️ by the Blend-Alarm Team**

*Wake up together, succeed together!* 🌅

---

## 📊 Project Stats

![GitHub stars](https://img.shields.io/github/stars/sansidsac/Blend-Alarm?style=social)
![GitHub forks](https://img.shields.io/github/forks/sansidsac/Blend-Alarm?style=social)
![GitHub issues](https://img.shields.io/github/issues/sansidsac/Blend-Alarm)
![GitHub license](https://img.shields.io/github/license/sansidsac/Blend-Alarm)

**Transform your morning routine. Download Blend-Alarm today!** 🚨⏰
