import os
from qdrant_client import QdrantClient
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI

# Make sure GOOGLE_API_KEY is set in your environment variables
# or pass google_api_key="Your_Key" explicitly below.

embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001")
llm = ChatGoogleGenerativeAI(model="gemini-pro")

qdrant = QdrantClient(url="http://localhost:6333")

def health_ai(query):
    # Use Gemini embeddings for the query
    vector = embeddings.embed_query(query)
    
    hits = qdrant.search(
        collection_name="health_docs",
        query_vector=vector,
        limit=3
    )
    context = "".join([h.payload["text"] for h in hits])
    prompt = f"Context: {context}\nQuestion: {query}"
    
    # Use Gemini Pro for the response
    response = llm.invoke(prompt)
    return response.content
