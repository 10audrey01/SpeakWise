import random
import time

# A comprehensive list of the 44 English phonemes
PHONEMES = [
    # Consonants & Consonant Digraphs. Note: th (unvoiced) th_v (voiced)
    'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z',
    'ch', 'sh', 'th' , 'th_v' , 'zh', 'ng', 'wh',
    
    # Short Vowels
    'a', 'e', 'i', 'o', 'u',
    # Long Vowels
    'ā', 'ē', 'ī', 'ō', 'ū',
    # Other Vowels & Diphthongs
    'oo', 'o͝o', 'oi', 'ou', 'aw', 'ar', 'er', 'or', 'ur'
]

# A list of potential speech issues from clinician perspective.
POTENTIAL_ISSUES = [
    "Atypical prosody", "Atypical resonance", "Audible inspiration", "Breathiness", 
    "Breathy voice (continuous)", "Breathy voice (transient)", "Distorted vowels", 
    "Excess and equal stress", "Excess loudness variation", "Forced inspiration-expiration", 
    "Grunt at end of expiration", "Harsh voice", "Hoarse (wet) voice", "Hypernasality", 
    "Hyponasality", "Impaired emphasis", "Impaired loudness control", 
    "Impaired pitch control", "Imprecise consonants", "Inappropriate silences", 
    "Increase of rate in segments", "Increase of rate overall", 
    "Irregular articulatory breakdowns", "Loudness decay", "Low pitch", 
    "Monoloudness", "Monopitch", "Nasal Emission", "Naturalness", "Pitch breaks", 
    "Pitch level", "Prolonged intervals", "Prolonged phonemes", "Rate", 
    "Reduced stress", "Repeated phonemes", "Short phrases", "Short rushes of speech", 
    "Slow rate", "Strained-strangled voice", "Variable rate", "Voice stoppages", 
    "Voice tremor"
]


# A dictionary of example sentences and their phonetic transcriptions using the new standard.
# This is a mock dataset for demonstration purposes.
SENTENCE_TRANSCRIPTIONS = {
    "The quick brown fox jumps over the lazy dog.": ['th_v', 'e', 'k', 'w', 'i', 'k', 'b', 'r', 'ou', 'n', 'f', 'o', 'k', 's', 'j', 'u', 'm', 'p', 's', 'ō', 'v', 'er', 'th_v', 'e', 'l', 'ā', 'z', 'ē', 'd', 'o', 'g'],
    "How much wood would a woodchuck chuck.": ['h', 'ou', 'm', 'u', 'ch', 'w', 'o͝o', 'd', 'w', 'o͝o', 'd', 'a', 'w', 'o͝o', 'd', 'ch', 'u', 'k', 'ch', 'u', 'k'],
    "She sells seashells by the seashore.": ['sh', 'ē', 's', 'e', 'l', 'z', 's', 'ē', 'sh', 'e', 'l', 'z', 'b', 'ī', 'th_v', 'e', 's', 'ē', 'sh', 'or'],
    "Peter Piper picked a peck of pickled peppers.": ['p', 'ē', 't', 'er', 'p', 'ī', 'p', 'er', 'p', 'i', 'k', 't', 'a', 'p', 'e', 'k', 'o', 'v', 'p', 'i', 'k', 'l', 'd', 'p', 'e', 'p', 'er', 'z']
}

def analyze_speech(reference_text: str, audio_data: bytes):
    """
    Simulates a comprehensive speech analysis, including a "perfect pronunciation" scenario.
    """
    print(f"--- Starting analysis for: '{reference_text}' ---")
    print(f"--- 'Received' audio data of size: {len(audio_data)} bytes ---")

    # Simulate a long processing time
    time.sleep(random.randint(3, 7))

    # --- NEW LOGIC: Add a third path for a "perfect" score ---
    
    # 25% chance of a perfect score
    if random.random() < 0.25: 
        print("--- Generating a 'perfect pronunciation' response. ---")
        is_correct = True
        transcription = [] # Empty list for phoneme transcription (unnecessary)
        phoneme_errors = [] # Empty list for no errors
        potential_issues = [] # Empty list for no issues
        overall_score = round(random.uniform(98, 100), 1)
        sentence = reference_text
    else:
        # 75% chance of generating a response with errors
        print("--- Generating a response with pronunciation errors. ---")
        is_correct = False
        
        # Now, decide between a predefined or random sentence for the error report
        if random.random() > 0.5:
            sentence, transcription = random.choice(list(SENTENCE_TRANSCRIPTIONS.items()))
            print(f"--- Using mock data for predefined sentence: '{sentence}' ---")
        else:
            sentence = "A randomly generated phonetic sequence."
            transcription_length = random.randint(15, 30)
            transcription = random.choices(PHONEMES, k=transcription_length)
            print(f"--- Generating a random phonetic sequence of length {transcription_length} ---")

        # Generate errors based on the chosen transcription
        num_errors = random.randint(1, 5)
        phoneme_errors = []
        error_indices = random.sample(range(len(transcription)), k=min(num_errors, len(transcription)))
        for index in error_indices:
            intended_phoneme = transcription[index]
            possible_given = [p for p in PHONEMES if p != intended_phoneme]
            given_phoneme = random.choice(possible_given)
            phoneme_errors.append({"intended": intended_phoneme, "given": given_phoneme, "position": index + 1})
        
        phoneme_errors.sort(key=lambda x: x["position"])
        potential_issues = random.sample(POTENTIAL_ISSUES, k=random.randint(1, 3))
        overall_score = round(random.uniform(50, 95), 1)

    # Assemble the final mock result
    mock_result = {
        "isCorrect": is_correct,
        "referenceText": sentence,
        "phonemeTranscription": transcription,
        "overallScore": overall_score,
        "potentialIssues": potential_issues,
        "phonemeErrors": phoneme_errors
    }

    print(f"--- Analysis complete. isCorrect: {is_correct} ---")
    return mock_result
