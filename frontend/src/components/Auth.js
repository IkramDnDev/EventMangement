import React, { Fragment, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  GlobalStyles,
  Head,
  Text,
  Input,
  Form,
  Container,
  FormContainer,
  Button,
  OverlayContainer,
  OverlayPanel,
  Overlay,
  ErrorMessage
} from "../styles/index.style";
import { useAuth } from '../context/AuthContext';

function Auth() {
  const [panelActive, setPanelActive] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [loginError, setLoginError] = useState("");
  const [uppercaseError, setUppercaseError] = useState("");
  const [lowercaseError, setLowercaseError] = useState("");
  const [digitError, setDigitError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isConfirmPasswordFocused, setIsConfirmPasswordFocused] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  const resetSignupErrors = () => {
    setSignupError("");
    setUppercaseError("");
    setLowercaseError("");
    setDigitError("");
    setConfirmPasswordError("");
  };

  const onSignInEvent = () => {
    setPanelActive(false);
    setLoginError("");
  };

  const onSignUpEvent = () => {
    setPanelActive(true);
    resetSignupErrors();
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@student\.1337\.ma$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const errors = {
      uppercase: "",
      lowercase: "",
      digit: ""
    };

    if (!/[A-Z]/.test(password)) {
      errors.uppercase = "Le mot de passe doit inclure des majuscules";
    }
    if (!/[a-z]/.test(password)) {
      errors.lowercase = "Le mot de passe doit inclure des minuscules";
    }
    if (!/\d/.test(password)) {
      errors.digit = "Le mot de passe doit inclure des chiffres";
    }

    return errors;
  };

  useEffect(() => {
    if (signupPassword !== confirmPassword) {
      setConfirmPasswordError("Les mots de passe ne correspondent pas");
    } else {
      setConfirmPasswordError("");
    }
  }, [signupPassword, confirmPassword]);

  useEffect(() => {
    if (signupPassword && isPasswordFocused) {
      const errors = validatePassword(signupPassword);
      setUppercaseError(errors.uppercase);
      setLowercaseError(errors.lowercase);
      setDigitError(errors.digit);
    } else {
      setUppercaseError("");
      setLowercaseError("");
      setDigitError("");
    }
  }, [signupPassword, isPasswordFocused]);

  useEffect(() => {
    if (confirmPassword && isConfirmPasswordFocused) {
      if (confirmPassword !== signupPassword) {
        setConfirmPasswordError("Les mots de passe ne correspondent pas");
      } else {
        setConfirmPasswordError("");
      }
    } else {
      setConfirmPasswordError("");
    }
  }, [confirmPassword, signupPassword, isConfirmPasswordFocused]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(''); // Réinitialiser l'erreur avant de commencer une nouvelle tentative

    try {
      const response = await axios.post('http://localhost:5000/login', { email, password });

      if (response.data.user) {
        const user = response.data.user;
        if (user.role === 'admin') {
          login(response.data.user);
          navigate('/admin');
        } else {
          login(response.data.user);
          navigate('/'); // Remplacez par la route de la page utilisateur
        }
      }
    } catch (error) {
      if (error.response) {
        setLoginError(error.response.data.error);
      } else {
        setLoginError('Erreur de connexion');
      }
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    resetSignupErrors();
  
    // Logs pour vérifier les données avant l'envoi
    console.log("Signup data:", {
      username: signupName,
      email: signupEmail,
      password: signupPassword,
      confirmPassword: confirmPassword
    });
  
    if (!validateEmail(signupEmail)) {
      setSignupError("Email doit contenir @student.1337.ma");
      return;
    }
  
    const passwordValidation = validatePassword(signupPassword);
    if (passwordValidation.uppercase || passwordValidation.lowercase || passwordValidation.digit) {
      setUppercaseError(passwordValidation.uppercase);
      setLowercaseError(passwordValidation.lowercase);
      setDigitError(passwordValidation.digit);
      return;
    }
  
    if (signupPassword !== confirmPassword) {
      setConfirmPasswordError("Les mots de passe ne correspondent pas");
      return;
    }
  
    try {
      const response = await axios.post('http://localhost:5000/register', {
        username: signupName,
        email: signupEmail,
        password: signupPassword,
        confirmPassword: confirmPassword
      });
      console.log("Response:", response.data); // Loguer la réponse
      if (response.data) {
        resetSignupErrors();
        onSignInEvent();
      } else {
        setSignupError("Échec de l'inscription");
      }
    } catch (error) {
      console.error("Error response:", error.response?.data); // Loguer l'erreur
      setSignupError(error.response?.data?.error || "Erreur d'inscription");
    }
  };

  return (
    <Fragment>
      <GlobalStyles />
      <Container
        id="container"
        className={`${panelActive ? "right-panel-active" : ""}`}
      >
        <FormContainer className="sign-up-container">
          <Form onSubmit={handleSignup}>
            <Head>Create Account</Head>
            <Input
              type="text"
              placeholder="Name"
              value={signupName}
              onChange={(e) => setSignupName(e.target.value)}
            />
            <Input
              type="text"
              placeholder="Email"
              value={signupEmail}
              onChange={(e) => {
                setSignupEmail(e.target.value);
                if (!validateEmail(e.target.value)) {
                  setSignupError("Email doit contenir @student.1337.ma");
                } else {
                  setSignupError("");
                }
              }}
            />
            {signupError && <ErrorMessage>{signupError}</ErrorMessage>}
            <Input
              type="password"
              placeholder="Password"
              value={signupPassword}
              onChange={(e) => setSignupPassword(e.target.value)}
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
            />
            {isPasswordFocused && (uppercaseError || lowercaseError || digitError) && (
              <Fragment>
                {uppercaseError && <ErrorMessage>{uppercaseError}</ErrorMessage>}
                {lowercaseError && <ErrorMessage>{lowercaseError}</ErrorMessage>}
                {digitError && <ErrorMessage>{digitError}</ErrorMessage>}
              </Fragment>
            )}
            <Input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onFocus={() => setIsConfirmPasswordFocused(true)}
              onBlur={() => setIsConfirmPasswordFocused(false)}
            />
            {isConfirmPasswordFocused && confirmPasswordError && <ErrorMessage>{confirmPasswordError}</ErrorMessage>}
            <Button type="submit">Sign Up</Button>
          </Form>
        </FormContainer>
        <FormContainer className="sign-in-container">
          <Form onSubmit={handleLogin}>
            <Head>Sign In</Head>
            <Input
              type="text"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {loginError && <ErrorMessage>{loginError}</ErrorMessage>}
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit">Sign In</Button>
          </Form>
        </FormContainer>
        <OverlayContainer>
          <Overlay>
            <OverlayPanel className="overlay-left">
              <Head>Welcome Back!</Head>
              <Text>
                To keep connected with us please login with your personal info
              </Text>
              <Button className="ghost" id="signIn" onClick={onSignInEvent}>
                Sign In
              </Button>
            </OverlayPanel>
            <OverlayPanel className="overlay-right">
              <Head>Hello, Friend!</Head>
              <Text>Enter your personal details and start journey with us</Text>
              <Button className="ghost" id="signUp" onClick={onSignUpEvent}>
                Sign Up
              </Button>
            </OverlayPanel>
          </Overlay>
        </OverlayContainer>
      </Container>
    </Fragment>
  );
}

export default Auth;
