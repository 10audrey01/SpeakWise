import time
import random

# --- MOCK G2P (Grapheme-to-Phoneme) and ALIGNMENT DATA ---
# In a real system, this would be the output of a G2P model and a forced aligner.
# It maps words to phonemes and phonemes to character indices in the word.
MOCK_ALIGNMENT_DATA = {
    # Common tongue twisters and test phrases for pronunciation analysis
    # "She sells seashells by the seashore."
    "She": [{"phoneme": "sh", "start": 0, "end": 1}, {"phoneme": "ē", "start": 2, "end": 2}],
    "sells": [{"phoneme": "s", "start": 0, "end": 0}, {"phoneme": "e", "start": 1, "end": 1}, {"phoneme": "l", "start": 2, "end": 3}, {"phoneme": "z", "start": 4, "end": 4}],
    "seashells": [{"phoneme": "s", "start": 0, "end": 0}, {"phoneme": "ē", "start": 1, "end": 2}, {"phoneme": "sh", "start": 3, "end": 4}, {"phoneme": "e", "start": 5, "end": 5}, {"phoneme": "l", "start": 6, "end": 7}, {"phoneme": "z", "start": 8, "end": 8}],
    "by": [{"phoneme": "b", "start": 0, "end": 0}, {"phoneme": "ī", "start": 1, "end": 1}],
    "the": [{"phoneme": "th_v", "start": 0, "end": 1}, {"phoneme": "e", "start": 2, "end": 2}],
    "seashore": [{"phoneme": "s", "start": 0, "end": 0}, {"phoneme": "ē", "start": 1, "end": 2}, {"phoneme": "sh", "start": 3, "end": 4}, {"phoneme": "or", "start": 5, "end": 7}],
    # "The quick brown fox jumps over the lazy dog."
    "The": [{"phoneme": "th_v", "start": 0, "end": 1}, {"phoneme": "e", "start": 2, "end": 2}],
    "quick": [{"phoneme": "k", "start": 0, "end": 0}, {"phoneme": "w", "start": 1, "end": 1}, {"phoneme": "i", "start": 2, "end": 2}, {"phoneme": "k", "start": 3, "end": 4}],
    "brown": [{"phoneme": "b", "start": 0, "end": 0}, {"phoneme": "r", "start": 1, "end": 1}, {"phoneme": "ou", "start": 2, "end": 3}, {"phoneme": "n", "start": 4, "end": 4}],
    "fox": [{"phoneme": "f", "start": 0, "end": 0}, {"phoneme": "o", "start": 1, "end": 1}, {"phoneme": "k", "start": 2, "end": 2}, {"phoneme": "s", "start": 2, "end": 2}],
    "jumps": [{"phoneme": "j", "start": 0, "end": 0}, {"phoneme": "u", "start": 1, "end": 1}, {"phoneme": "m", "start": 2, "end": 2}, {"phoneme": "p", "start": 3, "end": 3}, {"phoneme": "s", "start": 4, "end": 4}],
    "over": [{"phoneme": "ō", "start": 0, "end": 0}, {"phoneme": "v", "start": 1, "end": 1}, {"phoneme": "er", "start": 2, "end": 3}],
    "lazy": [{"phoneme": "l", "start": 0, "end": 0}, {"phoneme": "ā", "start": 1, "end": 1}, {"phoneme": "z", "start": 2, "end": 2}, {"phoneme": "ē", "start": 3, "end": 3}],
    "dog": [{"phoneme": "d", "start": 0, "end": 0}, {"phoneme": "o", "start": 1, "end": 1}, {"phoneme": "g", "start": 2, "end": 2}],
    # "How much wood would a woodchuck chuck."
    "How": [{"phoneme": "h", "start": 0, "end": 0}, {"phoneme": "ou", "start": 1, "end": 2}],
    "much": [{"phoneme": "m", "start": 0, "end": 0}, {"phoneme": "u", "start": 1, "end": 1}, {"phoneme": "ch", "start": 2, "end": 3}],
    "wood": [{"phoneme": "w", "start": 0, "end": 0}, {"phoneme": "o͝o", "start": 1, "end": 2}, {"phoneme": "d", "start": 3, "end": 3}],
    "would": [{"phoneme": "w", "start": 0, "end": 0}, {"phoneme": "o͝o", "start": 1, "end": 3}, {"phoneme": "d", "start": 4, "end": 4}],
    "a": [{"phoneme": "a", "start": 0, "end": 0}],
    "woodchuck": [{"phoneme": "w", "start": 0, "end": 0}, {"phoneme": "o͝o", "start": 1, "end": 2}, {"phoneme": "d", "start": 3, "end": 3}, {"phoneme": "ch", "start": 4, "end": 5}, {"phoneme": "u", "start": 6, "end": 6}, {"phoneme": "k", "start": 7, "end": 8}],
    "chuck": [{"phoneme": "ch", "start": 0, "end": 1}, {"phoneme": "u", "start": 2, "end": 2}, {"phoneme": "k", "start": 3, "end": 4}],
    # "Peter Piper picked a peck of pickled peppers."
    "Peter": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "ē", "start": 1, "end": 1}, {"phoneme": "t", "start": 2, "end": 2}, {"phoneme": "er", "start": 3, "end": 4}],
    "Piper": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "ī", "start": 1, "end": 1}, {"phoneme": "p", "start": 2, "end": 2}, {"phoneme": "er", "start": 3, "end": 4}],
    "picked": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "i", "start": 1, "end": 1}, {"phoneme": "k", "start": 2, "end": 3}, {"phoneme": "t", "start": 4, "end": 5}],
    "peck": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "e", "start": 1, "end": 1}, {"phoneme": "k", "start": 2, "end": 3}],
    "of": [{"phoneme": "o", "start": 0, "end": 0}, {"phoneme": "v", "start": 1, "end": 1}],
    "pickled": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "i", "start": 1, "end": 1}, {"phoneme": "k", "start": 2, "end": 3}, {"phoneme": "l", "start": 4, "end": 4}, {"phoneme": "d", "start": 5, "end": 6}],
    "peppers": [{"phoneme": "p", "start": 0, "end": 0}, {"phoneme": "e", "start": 1, "end": 1}, {"phoneme": "p", "start": 2, "end": 3}, {"phoneme": "er", "start": 4, "end": 5}, {"phoneme": "z", "start": 6, "end": 6}]}

# Extract all unique phonemes for generating random mistakes
PHONEMES = list(set([p['phoneme'] for word in MOCK_ALIGNMENT_DATA.values() for p in word]))

# Real pronunciation issues that could be detected by speech analysis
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


def analyze_speech(reference_text: str, audio_data: bytes):
    """
    Simulates an advanced analysis that returns a structured result
    with character indices for highlighting errors.
    """
    print(f"--- Starting advanced analysis for: '{reference_text}' ---")

    # 20% chance: treat the entire utterance as perfectly correct and short-circuit.
    if random.random() < 0.20:
        words_in_text = reference_text.split()
        word_results = []
        current_char_index = 0
        
        # Build perfect result for all words
        for word in words_in_text:
            clean_word = word.strip(".,?!")
            if clean_word not in MOCK_ALIGNMENT_DATA:
                current_char_index += len(word) + 1
                continue
            phonemes = MOCK_ALIGNMENT_DATA[clean_word]
            phoneme_results = []
            for p_info in phonemes:
                phoneme_results.append({
                    "phoneme": p_info["phoneme"],
                    "isCorrect": True,
                    "given": p_info["phoneme"],
                    "startCharIndex": current_char_index + p_info["start"],
                    "endCharIndex": current_char_index + p_info["end"]
                })
            word_results.append({
                "word": word,
                "isCorrect": True,
                "startCharIndex": current_char_index,
                "endCharIndex": current_char_index + len(word) - 1,
                "phonemes": phoneme_results
            })
            current_char_index += len(word) + 1
        
        mock_result = {
            "isCorrect": True,
            "overallScore": round(random.uniform(92, 99), 1),
            "potentialIssues": [],
            "words": word_results
        }
        print("--- Early success path (all correct). ---")
        return mock_result

    # Normal (non-short-circuit) path simulates heavier processing delay
    time.sleep(random.randint(2, 5))

    words_in_text = reference_text.split()
    word_results = []
    current_char_index = 0
    overall_correct = True

    # Process each word and introduce random pronunciation errors
    for word in words_in_text:
        # Use .strip() to handle punctuation attached to words, though our mock data is simple
        clean_word = word.strip(".,?!")
        if clean_word not in MOCK_ALIGNMENT_DATA:
            # Skip words not in our simple mock dictionary
            current_char_index += len(word) + 1
            continue

        phonemes = MOCK_ALIGNMENT_DATA[clean_word]
        phoneme_results = []
        word_is_correct = True

        for p_info in phonemes:
            phoneme = p_info["phoneme"]
            is_correct = random.random() > 0.2  # 80% chance each phoneme is correct
            given_phoneme = phoneme
            
            # Generate a random mispronunciation if incorrect
            if not is_correct:
                word_is_correct = False
                overall_correct = False
                possible_given = [p for p in PHONEMES if p != phoneme]
                given_phoneme = random.choice(possible_given) if possible_given else phoneme

            phoneme_results.append({
                "phoneme": phoneme,
                "isCorrect": is_correct,
                "given": given_phoneme,
                "startCharIndex": current_char_index + p_info["start"],
                "endCharIndex": current_char_index + p_info["end"]
            })
            
        word_results.append({
            "word": word,
            "isCorrect": word_is_correct,
            "startCharIndex": current_char_index,
            "endCharIndex": current_char_index + len(word) - 1,
            "phonemes": phoneme_results
        })
        current_char_index += len(word) + 1 # Move to the start of the next word

    # Build final result with score and issues based on correctness
    mock_result = {
        "isCorrect": overall_correct,
        "overallScore": round(random.uniform(70, 98), 1) if overall_correct else round(random.uniform(50, 85), 1),
        "potentialIssues": [] if overall_correct else random.sample(POTENTIAL_ISSUES, k=random.randint(1, 4)),
        "words": word_results
    }
    
    print("--- Analysis complete. ---")
    return mock_result



