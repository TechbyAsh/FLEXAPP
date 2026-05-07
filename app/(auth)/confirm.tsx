import { useContext, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../context/authContext';
import { useTheme } from '../../context/ThemeContext';
import { getPendingConfirmationEmail } from '../../services/authService';

export default function ConfirmScreen() {
  const theme = useTheme();
  const auth = useContext(AuthContext);
  const params = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState<string>(params.email ?? '');
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (email) return;
    (async () => {
      const pending = await getPendingConfirmationEmail();
      if (pending) {
        setEmail(pending);
      }
    })();
  }, [email]);

  const handleConfirm = async () => {
    if (!auth) {
      setErrorMessage('Authentication system error. Please try again later.');
      return;
    }
    if (!email || !code) {
      setErrorMessage('Please enter your email and verification code.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const result = await auth.confirmSignup(email, code);
      if (result.isSignUpComplete) {
        setInfoMessage('Your account is verified. Please log in to continue.');
        router.replace({ pathname: '/(auth)/login', params: { email } });
        return;
      }
      setInfoMessage(`Additional step required: ${result.nextStep}`);
    } catch (error: any) {
      console.error('Confirm error:', error);
      setErrorMessage(error?.message ?? 'Could not confirm account.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!auth) {
      setErrorMessage('Authentication system error. Please try again later.');
      return;
    }
    if (!email) {
      setErrorMessage('Please enter the email used during signup.');
      return;
    }

    setResending(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      await auth.resendCode(email);
      setInfoMessage('A new verification code has been sent to your email.');
    } catch (error: any) {
      console.error('Resend code error:', error);
      setErrorMessage(error?.message ?? 'Could not resend the verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#121212']} style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.headerContainer}>
            <Text style={[styles.title, { color: theme.colors.secondary, fontFamily: theme.typography.fontFamily.bold }]}>
              Confirm Your Email
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.text }]}>
              Enter the 6-digit code we sent to your email to activate your FLEX account.
            </Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Email</Text>
              <View style={[styles.inputWrapper, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
                <Ionicons name="mail-outline" size={20} color={theme.colors.text} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.colors.text }]}
                  placeholder="Your email"
                  placeholderTextColor="#666"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Verification Code</Text>
              <View style={[styles.inputWrapper, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
                <Ionicons name="key-outline" size={20} color={theme.colors.text} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.colors.text }]}
                  placeholder="6-digit code"
                  placeholderTextColor="#666"
                  keyboardType="number-pad"
                  value={code}
                  onChangeText={setCode}
                  maxLength={6}
                />
              </View>
            </View>

            {errorMessage ? (
              <Text style={[styles.errorText, { color: 'red' }]}>{errorMessage}</Text>
            ) : null}
            {infoMessage ? (
              <Text style={[styles.infoText, { color: theme.colors.secondary }]}>{infoMessage}</Text>
            ) : null}

            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: theme.colors.secondary, opacity: loading ? 0.6 : 1 }]}
              onPress={handleConfirm}
              disabled={loading}
            >
              <Text style={[styles.primaryButtonText, { color: theme.colors.primary, fontFamily: theme.typography.fontFamily.bold }]}>
                {loading ? 'Verifying…' : 'Verify Account'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleResend} disabled={resending} style={styles.resendButton}>
              <Text style={[styles.resendText, { color: theme.colors.secondary }]}>
                {resending ? 'Sending new code…' : 'Resend verification code'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace('/(auth)/login')} style={styles.backToLogin}>
              <Text style={[styles.backToLoginText, { color: theme.colors.text }]}>Back to login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: 40,
    paddingBottom: 24,
  },
  headerContainer: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.8,
  },
  formContainer: {
    paddingHorizontal: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
  },
  primaryButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  primaryButtonText: {
    fontSize: 16,
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  backToLogin: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  backToLoginText: {
    fontSize: 14,
    opacity: 0.8,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
});
