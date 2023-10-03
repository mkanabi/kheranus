import os
import json
import re

def create_poet_data(main_folder):
    directoryHierarchy = []
    
    for poet_name in os.listdir(main_folder):
        poet_path = os.path.join(main_folder, poet_name)
        if os.path.isdir(poet_path):
            poet_data = {
                "poetName": poet_name,
                "books": []
            }

            for book_name in os.listdir(poet_path):
                book_path = os.path.join(poet_path, book_name)
                if os.path.isdir(book_path):
                    book_data = {
                        "bookName": book_name,
                        "poems": []
                    }

                    for poem_file in os.listdir(book_path):
                        poem_path = os.path.join(book_path, poem_file)
                        if os.path.isfile(poem_path) and not poem_file.lower().endswith('.html'):
                            with open(poem_path, "r", encoding="utf-8") as file:
                                poem_name = poem_file

                                # Skip the first 4 lines
                                for _ in range(4):
                                    file.readline()

                                poem_paragraph = file.read().strip()
                                
                                # Replace line breaks with one space
                                poem_paragraph = re.sub(r'\n', ' ', poem_paragraph)
                                
                                # Limit each paragraph to 5 words
                                words = poem_paragraph.split()[:200]
                                poem_paragraph = ' '.join(words)

                                poem_data = {
                                    "poemName": poem_name,
                                    "paragraph": poem_paragraph
                                }
                                book_data["poems"].append(poem_data)

                    poet_data["books"].append(book_data)

            directoryHierarchy.append(poet_data)

    return directoryHierarchy

def format_as_js_array(data):
    js_array = ["// The directory hierarchy", "const directoryHierarchy = ["]

    def add_tabs(json_str):
        lines = json_str.split('\n')
        indented_lines = ['    ' + line for line in lines]
        return '\n'.join(indented_lines)

    for poet in data:
        poet_str = json.dumps(poet, ensure_ascii=False, indent=2)
        poet_str = add_tabs(poet_str)
        js_array.append(poet_str)
    js_array.append("];")
    
    return '\n'.join(js_array)

if __name__ == "__main__":
    main_folder = "شیعرەکان"  # Replace with the path to your main folder containing the poet data
    result = create_poet_data(main_folder)

    output_file = "output.js"  # Specify the file name for the output JavaScript file
    with open(output_file, "w", encoding="utf-8") as js_file:
        js_file.write(format_as_js_array(result))

    print(f"Data saved to '{output_file}'")
