import time
import random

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
    Simulates a comprehensive and realistic speech analysis process
    """
    print(f"--- Starting comprehensive analysis for: '{reference_text}' ---")
    print(f"--- 'Received' audio data of size: {len(audio_data)} bytes for the simulation ---")

    # Simulate audio processing
    # user_pronounced_phonemes = some_audio_library.process_audio(audio_data)

    # Decide whether to use a predefined sentence or generate a random one 
    if random.random() > 0.5:
        # Path 1: Use a predefined sentence
        sentence, transcription = random.choice(list(SENTENCE_TRANSCRIPTIONS.items()))
        print(f"--- Using mock data for predefined sentence: '{sentence}' ---")
    else:
        # Path 2: Generate a completely random sequence of phonemes
        sentence = reference_text
        transcription_length = random.randint(15, 30)
        transcription = random.choices(PHONEMES, k=transcription_length)
        print(f"--- Generating a random phonetic sequence of length {transcription_length} ---")

    # Simulate a long processing time
    processing_time = random.randint(3, 7)
    time.sleep(processing_time)

    # Generate a random number of phoneme errors (between 1 and 5)
    num_errors = random.randint(1, 5)
    phoneme_errors = []
    
    # Get unique, random positions in the transcription to introduce errors
    error_indices = random.sample(range(len(transcription)), k=min(num_errors, len(transcription)))

    # Create the detailed error objects
    for index in error_indices:
        intended_phoneme = transcription[index]
        # Randomly pick a *different* phoneme for what the user *actually* said
        possible_given = [p for p in PHONEMES if p != intended_phoneme]
        given_phoneme = random.choice(possible_given)
        
        phoneme_errors.append({
            "intended": intended_phoneme,
            "given": given_phoneme,
            "position": index + 1
        })
    
    phoneme_errors.sort(key=lambda x: x["position"])

    # Assemble the final mock result
    mock_result = {
        "referenceText": sentence,
        "overallScore": round(random.uniform(50, 98), 1),
        "potentialIssues": random.sample(POTENTIAL_ISSUES, k=random.randint(1, 3)), # Sample from the new list
        "phonemeErrors": phoneme_errors
    }

    print(f"--- Analysis complete. Generated {len(phoneme_errors)} errors. ---")
    return mock_result
